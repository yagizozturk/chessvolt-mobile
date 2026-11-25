import { Chess } from "chess.js";

import { EngineError } from "@/engine/engine-error";
import type { AnalysisEngine, EngineStartOptions, SearchLimit, SearchResult } from "@/engine/types";
import { analyzePgnWithStockfish } from "@/features/game-analysis/utilities/analyze-pgn-with-stockfish";

// 3...Nf6?? 4.Qxf7# : siyahın hatası tek kritik an.
const PGN = `[White "Alice"]
[Black "Bob"]
[WhiteElo "1500"]
[BlackElo "1500"]
[Result "1-0"]

1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7# 1-0`;

function fenAfter(sans: string[]) {
  const game = new Chess();
  sans.forEach((san) => game.move(san));
  return game.fen();
}

const BEFORE_NF6 = fenAfter(["e4", "e5", "Bc4", "Nc6", "Qh5"]);
const AFTER_NF6 = fenAfter(["e4", "e5", "Bc4", "Nc6", "Qh5", "Nf6"]);

type Call = { fen: string; limit: SearchLimit };

/** Pozisyona göre sabit cevap veren sahte motor. Varsayılan: eşit pozisyon, ilk yasal hamle. */
function createFakeEngine(overrides: Map<string, Partial<SearchResult>> = new Map()) {
  const calls: Call[] = [];
  const state = { started: null as EngineStartOptions | null, disposed: false };

  const engine: AnalysisEngine = {
    async start(options) {
      state.started = options;
      return { engineName: "Fake", startupMs: 0 };
    },
    async analyze(fen, limit, signal) {
      if (signal?.aborted) throw new EngineError("aborted", "Analysis aborted");
      calls.push({ fen, limit });
      const firstMove = new Chess(fen).moves({ verbose: true })[0];
      const uci = `${firstMove.from}${firstMove.to}`;
      return {
        bestMove: uci,
        score: { depth: limit.depth, scoreCp: 0, mateIn: null },
        lines: [{ multipv: 1, depth: limit.depth, uci, scoreCp: 0, mateIn: null, pv: [uci] }],
        elapsedMs: 1,
        restarts: 0,
        ...overrides.get(fen),
      };
    },
    onEvent: () => () => undefined,
    async dispose() {
      state.disposed = true;
    },
  };

  return { engine, calls, state };
}

function blunderOverrides() {
  return new Map<string, Partial<SearchResult>>([
    [
      BEFORE_NF6,
      {
        bestMove: "g7g6",
        score: { depth: 20, scoreCp: 0, mateIn: null },
        lines: [
          { multipv: 1, depth: 18, uci: "g7g6", scoreCp: 0, mateIn: null, pv: ["g7g6"] },
          { multipv: 2, depth: 18, uci: "d8e7", scoreCp: -20, mateIn: null, pv: ["d8e7"] },
        ],
      },
    ],
    [AFTER_NF6, { bestMove: "h5f7", score: { depth: 20, scoreCp: null, mateIn: 1 } }],
  ]);
}

test("runs the web's passes and settings and finds the blunder with its alternative", async () => {
  const { engine, calls, state } = createFakeEngine(blunderOverrides());
  const progress: [number, number][] = [];

  const analysis = await analyzePgnWithStockfish(() => engine, PGN, {
    playerColor: "b",
    onProgress: (completed, total) => progress.push([completed, total]),
  });

  expect(state.started).toEqual({ hashMb: 64 });
  expect(state.disposed).toBe(true);

  // Scan: son pozisyon (mat) motora gitmez, kalan 7 pozisyon geriye doğru aranır.
  const scans = calls.filter((call) => call.limit.depth === 14);
  expect(scans).toHaveLength(7);
  expect(scans[0].fen).toBe(AFTER_NF6);
  expect(scans[0].limit).toEqual({ depth: 14, movetimeMs: 3_000, timeoutMs: 20_000 });

  // Verify: hatanın iki tarafı, sondan başa.
  const verifies = calls.filter((call) => call.limit.depth === 20);
  expect(verifies.map((call) => call.fen)).toEqual([AFTER_NF6, BEFORE_NF6]);
  expect(verifies[0].limit).toEqual({ depth: 20, movetimeMs: 8_000, timeoutMs: 20_000 });

  // Alternative: sadece oyuncunun (siyah) kritik anı, MultiPV 2.
  const alternatives = calls.filter((call) => call.limit.depth === 18);
  expect(alternatives).toEqual([
    { fen: BEFORE_NF6, limit: { depth: 18, movetimeMs: 6_000, multiPv: 2, timeoutMs: 20_000 } },
  ]);

  expect(analysis).toMatchObject({ moveCount: 7, depth: 20 });
  expect(analysis.criticalMoments).toEqual([
    expect.objectContaining({
      ply: 5,
      fen: BEFORE_NF6,
      playedUci: "g8f6",
      playedSan: "Nf6",
      bestUci: "g7g6",
      bestSan: "g6",
      alternativeUci: "d8e7",
      alternativeSan: "Qe7",
      quality: "blunder",
      turn: "b",
    }),
  ]);

  const [lastCompleted, lastTotal] = progress[progress.length - 1];
  expect(lastCompleted).toBe(lastTotal);
  expect(progress.every(([completed, total]) => completed <= total)).toBe(true);
});

test("skips the alternative search for the opponent's moments", async () => {
  const { engine, calls } = createFakeEngine(blunderOverrides());

  const analysis = await analyzePgnWithStockfish(() => engine, PGN, { playerColor: "w" });

  expect(calls.some((call) => call.limit.multiPv === 2)).toBe(false);
  expect(analysis.criticalMoments).toHaveLength(1);
  expect(analysis.criticalMoments[0].alternativeUci).toBeUndefined();
});

test("does not offer an alternative that scores far below the best line", async () => {
  const overrides = blunderOverrides();
  const before = overrides.get(BEFORE_NF6)!;
  overrides.set(BEFORE_NF6, {
    ...before,
    lines: [before.lines![0], { multipv: 2, depth: 18, uci: "d8e7", scoreCp: -400, mateIn: null, pv: ["d8e7"] }],
  });
  const { engine } = createFakeEngine(overrides);

  const analysis = await analyzePgnWithStockfish(() => engine, PGN, { playerColor: "b" });

  expect(analysis.criticalMoments[0].alternativeUci).toBeUndefined();
});

test("an engine error stops the analysis and still closes the engine", async () => {
  const { engine, state } = createFakeEngine();
  engine.analyze = async () => {
    throw new EngineError("failed", "WebView content process terminated (iOS)");
  };

  await expect(analyzePgnWithStockfish(() => engine, PGN)).rejects.toMatchObject({ code: "failed" });
  expect(state.disposed).toBe(true);
});

test("an aborted analysis rejects with an AbortError and closes the engine", async () => {
  const { engine, state } = createFakeEngine();
  const controller = new AbortController();
  const analyze = engine.analyze;
  let searches = 0;
  engine.analyze = async (fen, limit, signal) => {
    searches += 1;
    if (searches === 3) controller.abort();
    return analyze(fen, limit, signal);
  };

  await expect(analyzePgnWithStockfish(() => engine, PGN, { signal: controller.signal })).rejects.toMatchObject({
    name: "AbortError",
  });
  expect(state.disposed).toBe(true);
});

test("an empty PGN is rejected before the engine starts", async () => {
  const createEngine = jest.fn();
  await expect(analyzePgnWithStockfish(createEngine, "")).rejects.toThrow("Invalid or empty PGN");
  expect(createEngine).not.toHaveBeenCalled();
});
