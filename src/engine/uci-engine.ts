import { appStateActivity } from "@/engine/app-activity";
import { EngineError, type EngineErrorCode, throwIfAborted } from "@/engine/engine-error";
import { startForegroundTimer } from "@/engine/foreground-timer";
import type {
  AnalysisEngine,
  AppActivity,
  EngineEvent,
  EngineLine,
  EngineStartInfo,
  EngineStartOptions,
  SearchLimit,
  SearchResult,
  UciTransport,
} from "@/engine/types";
import { parseEngine } from "@/shared/engine/parse-engine";
import type { EngineInfo } from "@/shared/types/engine-info";

// ================================================================================================
// UCI protokolü, taşımadan bağımsız. Davranış web'in analyze-pgn-with-stockfish.ts'iyle aynı:
//   başlatma: uci → setoption Hash → isready → readyok (15 sn) → ucinewgame
//   arama:    position fen → go depth D movetime M; lowerbound/upperbound satırları atlanır;
//             zaman aşımı (20 sn) ya da iptal → stop.
// Mobil ekleri:
//   - Durdurulan aramanın geç gelen bestmove'u yutulur (sonraki aramaya karışmaz); işlemler sıraya girer.
//   - Zaman aşımları sadece ön planda geçen süreyi sayar (foreground-timer.ts).
//   - Uygulama arka plana geçince arama durdurulur; ön plana dönünce aynı pozisyon baştan aranır. Zamanlayıcının
//     geç dolması (askıya alınma) da aynı şekilde aramayı tekrarlatır. Böylece analiz kaldığı yerden sürer.
// ================================================================================================

const START_TIMEOUT_MS = 15_000;
const SEARCH_TIMEOUT_MS = 20_000;
/** stop'tan sonra bestmove için beklenen en uzun süre; gelmezse motor yine boşta sayılır. */
const DRAIN_TIMEOUT_MS = 3_000;
/** Aynı arama üst üste bu kadar kez askıya alınma yüzünden kesilirse zaman aşımı sayılır. */
const MAX_SUSPENDED_RESTARTS = 3;

const now = () => performance.now();

/**
 * Web'deki pickComparableLines: en çok satır veren iterasyon, sonra en derini. Yarıda kesilen arama bitmemiş
 * satırları bir derinlik aşağıda raporlar; daha derin ama eksik bir set farklı derinlikleri karşılaştırırdı.
 */
function pickComparableLines(linesByDepth: Map<number, EngineLine[]>): EngineLine[] {
  let picked: EngineLine[] = [];
  let pickedDepth = -1;

  for (const [depth, lines] of linesByDepth) {
    const leading: EngineLine[] = [];
    for (let i = 0; i < lines.length && lines[i]; i++) leading.push(lines[i]);

    if (leading.length > picked.length || (leading.length === picked.length && depth > pickedDepth)) {
      picked = leading;
      pickedDepth = depth;
    }
  }

  return picked;
}

type AttemptOutcome =
  | { type: "result"; result: Omit<SearchResult, "restarts"> }
  | { type: "error"; error: unknown }
  | { type: "interrupted"; reason: "background" | "suspended" };

export type UciEngineOptions = {
  activity?: AppActivity;
};

export function createUciEngine(transport: UciTransport, options: UciEngineOptions = {}): AnalysisEngine {
  const activity = options.activity ?? appStateActivity;
  const listeners = new Set<(event: EngineEvent) => void>();
  const unsubscribers: (() => void)[] = [];

  /** O an satırları dinleyen tek tüketici (el sıkışma, arama, bestmove bekleme). */
  let consumer: ((line: string) => void) | null = null;
  /** Çökme ya da dispose olursa o anki işlemi bitirir. */
  let failCurrent: ((error: EngineError) => void) | null = null;
  let failure: string | null = null;
  let disposed = false;
  let startCalled = false;
  let started = false;
  let currentMultiPv = 1;
  let queue: Promise<void> = Promise.resolve();

  const emit = (event: EngineEvent) => listeners.forEach((listener) => listener(event));

  /** İşlemleri sıraya koyar; bir öncekinin hatası sıradakini durdurmaz. */
  function exclusive<T>(task: () => Promise<T>): Promise<T> {
    const run = queue.then(task, task);
    queue = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }

  function handleLine(raw: string) {
    for (const part of raw.split("\n")) {
      const line = part.trim();
      if (!line) continue;
      if (line.startsWith("info string ")) emit({ type: "info-string", text: line.slice(12) });
      consumer?.(line);
    }
  }

  function handleFailure(reason: string) {
    if (failure || disposed) return;
    failure = reason;
    emit({ type: "failure", reason });
    failCurrent?.(new EngineError("failed", reason));
  }

  function assertUsable() {
    if (disposed) throw new EngineError("aborted", "Engine disposed");
    if (failure) throw new EngineError("failed", failure);
    if (!started) throw new EngineError("not-started", "Engine has not been started");
  }

  /** match true dönen satır gelene kadar bekler. Komutlar bu çağrıdan SONRA gönderilmeli. */
  function waitForLine(
    match: (line: string) => boolean,
    timeoutMs: number,
    timeout: { code: EngineErrorCode; message: string },
    signal?: AbortSignal,
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      let done = false;
      const finish = (error?: EngineError) => {
        if (done) return;
        done = true;
        cancelTimer();
        signal?.removeEventListener("abort", onAbort);
        consumer = null;
        failCurrent = null;
        if (error) reject(error);
        else resolve();
      };
      const onAbort = () => finish(new EngineError("aborted", "Analysis aborted"));
      const cancelTimer = startForegroundTimer({
        activity,
        ms: timeoutMs,
        onExpire: () => finish(new EngineError(timeout.code, timeout.message)),
      });
      signal?.addEventListener("abort", onAbort);
      failCurrent = finish;
      consumer = (line) => {
        if (match(line)) finish();
      };
    });
  }

  /** Uygulama ön plana gelene kadar bekler (arka planda arama başlatılmaz). */
  function waitForForeground(signal?: AbortSignal): Promise<void> {
    if (activity.isForeground()) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const finish = (error?: EngineError) => {
        unsubscribe();
        signal?.removeEventListener("abort", onAbort);
        failCurrent = null;
        if (error) reject(error);
        else resolve();
      };
      const unsubscribe = activity.onChange((foreground) => {
        if (foreground) finish();
      });
      const onAbort = () => finish(new EngineError("aborted", "Analysis aborted"));
      signal?.addEventListener("abort", onAbort);
      failCurrent = finish;
    });
  }

  async function start(startOptions: EngineStartOptions, signal?: AbortSignal): Promise<EngineStartInfo> {
    if (startCalled) throw new EngineError("busy", "Engine was already started");
    startCalled = true;

    return exclusive(async () => {
      const startedAt = now();
      throwIfAborted(signal);
      unsubscribers.push(
        transport.onLine(handleLine),
        transport.onNote((text) => emit({ type: "transport", text })),
        transport.onFailure(handleFailure),
      );

      try {
        await transport.open(signal);
        let engineName = "unknown";

        const ready = waitForLine(
          (line) => {
            if (line.startsWith("id name ")) engineName = line.slice(8);
            return line === "readyok";
          },
          START_TIMEOUT_MS,
          { code: "start-timeout", message: "Stockfish failed to start" },
          signal,
        );
        transport.send("uci");
        transport.send(`setoption name Hash value ${startOptions.hashMb}`);
        transport.send("isready");
        await ready;
        if (failure) throw new EngineError("failed", failure);

        transport.send("ucinewgame");
        started = true;

        return { engineName, startupMs: Math.round(now() - startedAt) };
      } catch (error) {
        await transport.close();
        throw error;
      }
    });
  }

  /**
   * Bir arama denemesi. outcome sonuç belli olunca (bestmove, hata, kesilme) çözülür; idle motor tekrar boşa
   * çıkınca (durdurulan aramanın bestmove'u geldiğinde) çözülür. Çağıran hatayı hemen alır, sıra idle'ı bekler.
   */
  function searchAttempt(fen: string, limit: SearchLimit, signal: AbortSignal | undefined) {
    let resolveOutcome!: (outcome: AttemptOutcome) => void;
    let resolveIdle!: () => void;
    const outcome = new Promise<AttemptOutcome>((resolve) => (resolveOutcome = resolve));
    const idle = new Promise<void>((resolve) => (resolveIdle = resolve));

    const startedAt = now();
    let latest: EngineInfo | null = null;
    const linesByDepth = new Map<number, EngineLine[]>();
    let settled = false;
    let idleReached = false;
    let cancelDrain: (() => void) | null = null;

    const settle = (value: AttemptOutcome) => {
      if (settled) return;
      settled = true;
      cancelTimeout();
      unsubscribeActivity();
      signal?.removeEventListener("abort", onAbort);
      resolveOutcome(value);
    };
    const becomeIdle = () => {
      if (idleReached) return;
      idleReached = true;
      cancelDrain?.();
      consumer = null;
      failCurrent = null;
      resolveIdle();
    };
    // Motor bu aramanın bestmove'unu gönderene kadar (ya da DRAIN süresi dolana kadar) sıradaki arama bekler.
    // Önce sonuç sabitlenir: stop'a hemen gelen bestmove bu denemenin sonucu sayılmaz.
    const stopWith = (value: AttemptOutcome) => {
      if (settled) return;
      settle(value);
      transport.send("stop");
      if (!idleReached) cancelDrain = startForegroundTimer({ activity, ms: DRAIN_TIMEOUT_MS, onExpire: becomeIdle });
    };

    const onAbort = () => stopWith({ type: "error", error: new EngineError("aborted", "Analysis aborted") });
    const cancelTimeout = startForegroundTimer({
      activity,
      ms: limit.timeoutMs ?? SEARCH_TIMEOUT_MS,
      onExpire: () => stopWith({ type: "error", error: new EngineError("search-timeout", "Stockfish timed out") }),
      onSuspended: () => stopWith({ type: "interrupted", reason: "suspended" }),
    });
    const unsubscribeActivity = activity.onChange((foreground) => {
      if (!foreground) stopWith({ type: "interrupted", reason: "background" });
    });
    signal?.addEventListener("abort", onAbort);
    failCurrent = (error) => {
      settle({ type: "error", error });
      becomeIdle();
    };

    consumer = (line) => {
      if (line.includes("lowerbound") || line.includes("upperbound")) return;

      const info = parseEngine(line);
      if (!info) return;

      if (info.bestmove) {
        const bestMove = info.bestmove === "(none)" ? null : info.bestmove;
        const score = latest
          ? { depth: latest.depth ?? null, scoreCp: latest.scoreCp ?? null, mateIn: latest.mateIn ?? null }
          : null;
        const lines = pickComparableLines(linesByDepth);
        settle({ type: "result", result: { bestMove, score, lines, elapsedMs: Math.round(now() - startedAt) } });
        becomeIdle();
        return;
      }

      if (settled) return;

      const hasScore = info.scoreCp != null || info.mateIn != null;
      if (!hasScore) return;

      // web analyzeFen: skoru olan en derin satır (aynı derinlikte sonuncusu).
      if (!(latest?.depth != null && info.depth != null && info.depth < latest.depth)) latest = info;

      // web analyzeTopLines: derinlik başına MultiPV satırları.
      const uci = info.pv?.[0];
      if (!uci || info.depth == null) return;
      const multipv = info.multipv ?? 1;
      const lines = linesByDepth.get(info.depth) ?? [];
      lines[multipv - 1] = {
        multipv,
        depth: info.depth,
        uci,
        scoreCp: info.scoreCp ?? null,
        mateIn: info.mateIn ?? null,
        pv: info.pv ?? [],
      };
      linesByDepth.set(info.depth, lines);
    };

    transport.send(`position fen ${fen}`);
    transport.send(`go depth ${limit.depth} movetime ${limit.movetimeMs}`);

    return { outcome, idle };
  }

  /** Sonucu resolve/reject ile verir; dönen promise motor tekrar boşa çıkınca biter (sıra için). */
  async function runSearch(
    fen: string,
    limit: SearchLimit,
    signal: AbortSignal | undefined,
    resolve: (result: SearchResult) => void,
    reject: (error: unknown) => void,
  ): Promise<void> {
    try {
      assertUsable();
      throwIfAborted(signal);
    } catch (error) {
      reject(error);
      return;
    }

    const multiPv = limit.multiPv ?? 1;
    if (multiPv !== currentMultiPv) {
      transport.send(`setoption name MultiPV value ${multiPv}`);
      currentMultiPv = multiPv;
    }

    let restarts = 0;
    let suspendedInARow = 0;

    for (;;) {
      try {
        await waitForForeground(signal);
        assertUsable();
      } catch (error) {
        reject(error);
        return;
      }

      const attempt = searchAttempt(fen, limit, signal);
      const outcome = await attempt.outcome;

      if (outcome.type === "result") {
        resolve({ ...outcome.result, restarts });
        await attempt.idle;
        return;
      }
      if (outcome.type === "error") {
        reject(outcome.error);
        await attempt.idle;
        return;
      }

      emit({ type: "search-interrupted", reason: outcome.reason });
      restarts += 1;
      suspendedInARow = outcome.reason === "suspended" ? suspendedInARow + 1 : 0;
      if (suspendedInARow > MAX_SUSPENDED_RESTARTS) {
        reject(new EngineError("search-timeout", "Stockfish timed out"));
        await attempt.idle;
        return;
      }
      await attempt.idle;
    }
  }

  function analyze(fen: string, limit: SearchLimit, signal?: AbortSignal): Promise<SearchResult> {
    return new Promise<SearchResult>((resolve, reject) => {
      void exclusive(() => runSearch(fen, limit, signal, resolve, reject));
    });
  }

  function onEvent(listener: (event: EngineEvent) => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  async function dispose() {
    disposed = true;
    started = false;
    failCurrent?.(new EngineError("aborted", "Engine disposed"));
    unsubscribers.splice(0).forEach((unsubscribe) => unsubscribe());
    await transport.close();
  }

  return { start, analyze, onEvent, dispose };
}
