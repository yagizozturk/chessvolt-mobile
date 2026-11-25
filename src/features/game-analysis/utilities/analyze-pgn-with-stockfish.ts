// Kaynak (uyarlama): chessvolt.com/features/game-analysis/utilities/analyze-pgn-with-stockfish.ts
// Algoritma ve ayarlar web'le aynı (Stockfish 19 lite, Hash 64, scan 14/3 sn, verify 20/8 sn, MultiPV 2 alternatif
// 18/6 sn, pozisyon başına 20 sn). Fark sadece motorun kendisi: Worker yerine AnalysisEngine. Web her analizde yeni
// bir worker açıp sonunda kapatır; burada da her analiz yeni bir motor oturumu açar ve sonunda kapatır.
import type { CriticalMoment } from "@/api/types/critical-moment";
import type { GameAnalysisResponseData } from "@/api/types/game-analysis-response-data";
import { EngineError, throwIfAborted } from "@/engine/engine-error";
import type { AnalysisEngine, EngineEvent, EngineScore, SearchLimit } from "@/engine/types";
import { type NormalizedPgnMove, getMovesFromPgn } from "@/shared/chess/get-moves-from-pgn";
import { getPlayerRatingsFromPgn } from "@/shared/chess/get-player-ratings-from-pgn";
import { getSanFromUci } from "@/shared/chess/get-san-from-uci";
import { getTerminalScore, getTurnFromFen, mateToWhiteCp, toSideToMoveCp } from "@/shared/engine/engine-score";
import { type ScoredPosition, getCriticalMoments } from "@/shared/game-analysis/get-critical-moments";
import { getWinPercent } from "@/shared/utils/get-move-quality";

const HASH_MB = 64;
const POSITION_TIMEOUT_MS = 20_000;

type PhaseLimit = Pick<SearchLimit, "depth" | "movetimeMs">;

const SCAN: PhaseLimit = { depth: 14, movetimeMs: 3_000 };
const VERIFY: PhaseLimit = { depth: 20, movetimeMs: 8_000 };
/** Win-percent drop (inaccuracy line) that sends both ends of a move to the deep search. */
const VERIFY_DROP = 5;
/** Progress weight of one deep search relative to one scan search. */
const VERIFY_COST = 6;

const ALTERNATIVE: PhaseLimit = { depth: 18, movetimeMs: 6_000 };
/** Engine lines searched per critical moment: the best move and one alternative. */
const ALTERNATIVE_LINE_COUNT = 2;
/** Max win-percent drop from the best line for the alternative to also count as a correct answer. */
const ALTERNATIVE_MAX_WIN_DROP = 7;
/** Progress weight of one alternative search relative to one scan search. */
const ALTERNATIVE_COST = 5;

export type AnalyzePgnWithStockfishOptions = {
  signal?: AbortSignal;
  onProgress?: (completed: number, total: number) => void;
  /** Only this side's critical moments become questions, so only they get an alternative search. Null searches both. */
  playerColor?: "w" | "b" | null;
  /** Motor olayları (kesilen aramalar, çökme); günlük ve hata mesajı için. */
  onEngineEvent?: (event: EngineEvent) => void;
};

/** One MultiPV line: its first move and the side-to-move score (mate as synthetic cp). */
type EngineLine = { uci: string; cp: number };

function whiteScoreFromEngine(score: EngineScore, turn: "w" | "b"): Pick<ScoredPosition, "whiteCp" | "mate"> | null {
  if (score.mateIn != null) {
    const mate = turn === "w" ? score.mateIn : -score.mateIn;
    return { whiteCp: mateToWhiteCp(mate), mate };
  }

  if (score.scoreCp != null) {
    return { whiteCp: turn === "w" ? score.scoreCp : -score.scoreCp, mate: null };
  }

  return null;
}

async function analyzeFen(
  engine: AnalysisEngine,
  fen: string,
  limit: PhaseLimit,
  signal: AbortSignal | undefined,
): Promise<ScoredPosition> {
  throwIfAborted(signal);

  const terminal = getTerminalScore(fen);
  if (terminal) {
    return { whiteCp: terminal.whiteCp, mate: terminal.mate, bestUci: null, bestSan: null };
  }

  const turn = getTurnFromFen(fen);
  const result = await engine.analyze(fen, { ...limit, timeoutMs: POSITION_TIMEOUT_MS }, signal);
  const score = result.score ? whiteScoreFromEngine(result.score, turn) : null;
  if (!score) throw new EngineError("no-score", "Stockfish returned no score");

  return {
    whiteCp: score.whiteCp,
    mate: score.mate,
    bestUci: result.bestMove,
    bestSan: getSanFromUci(fen, result.bestMove),
  };
}

function sideToMoveCpFromEngine(line: { scoreCp: number | null; mateIn: number | null }): number | null {
  if (line.mateIn != null) return mateToWhiteCp(line.mateIn);
  return line.scoreCp ?? null;
}

/** Best lines of one position, best first. */
async function analyzeTopLines(
  engine: AnalysisEngine,
  fen: string,
  limit: PhaseLimit,
  signal: AbortSignal | undefined,
): Promise<EngineLine[]> {
  throwIfAborted(signal);
  const result = await engine.analyze(
    fen,
    { ...limit, multiPv: ALTERNATIVE_LINE_COUNT, timeoutMs: POSITION_TIMEOUT_MS },
    signal,
  );

  // Web: satır skoru olmayan satırlar (cp == null) hiç kaydedilmez; bu yüzden ilk boşlukta durulur.
  const lines: EngineLine[] = [];
  for (const line of result.lines) {
    const cp = sideToMoveCpFromEngine(line);
    if (cp == null) break;
    lines.push({ uci: line.uci, cp });
  }
  return lines;
}

/**
 * Keeps the stored best move and adds the closest other line as an alternative answer, unless it scores
 * far below the top line (+5 vs +0.5). The move actually played is never an answer.
 */
function withAlternative(moment: CriticalMoment, lines: EngineLine[], rating: number | null): CriticalMoment {
  const [top] = lines;
  // Scores are measured against the top line; if that is the played move, this search disagrees it was a mistake.
  if (!top || top.uci === moment.playedUci) return moment;

  const topWin = getWinPercent(top.cp, rating);
  const alternative = lines.find(
    (line) =>
      line.uci !== moment.bestUci &&
      line.uci !== moment.playedUci &&
      topWin - getWinPercent(line.cp, rating) <= ALTERNATIVE_MAX_WIN_DROP,
  );
  const alternativeSan = alternative ? getSanFromUci(moment.fen, alternative.uci) : null;
  if (!alternative || !alternativeSan) return moment;

  return { ...moment, alternativeUci: alternative.uci, alternativeSan };
}

/** Positions on either side of a move that lost enough to matter, not yet searched deeply. Latest first. */
function getUnverifiedSuspects(moves: NormalizedPgnMove[], scores: ScoredPosition[], verified: Set<number>): number[] {
  const suspects = new Set<number>();

  for (let i = 0; i < moves.length; i++) {
    const turn = moves[i].turn;
    const winBefore = getWinPercent(toSideToMoveCp(scores[i].whiteCp, turn));
    const winAfter = getWinPercent(toSideToMoveCp(scores[i + 1].whiteCp, turn));
    if (winBefore - winAfter < VERIFY_DROP) continue;
    if (!verified.has(i)) suspects.add(i);
    if (!verified.has(i + 1)) suspects.add(i + 1);
  }

  return [...suspects].sort((a, b) => b - a);
}

export async function analyzePgnWithStockfish(
  createEngine: () => AnalysisEngine,
  pgn: string,
  options: AnalyzePgnWithStockfishOptions = {},
): Promise<GameAnalysisResponseData> {
  const moves = getMovesFromPgn(pgn);
  if (!moves?.length) {
    throw new Error("Invalid or empty PGN");
  }

  const fens = [moves[0].fenBefore, ...moves.map((move) => move.fenAfter)];
  const scores: ScoredPosition[] = new Array(fens.length);
  const verified = new Set<number>();
  const ratings = getPlayerRatingsFromPgn(pgn);
  const criticalMoments: CriticalMoment[] = [];

  const needsAlternative = (moment: CriticalMoment) =>
    moment.bestUci !== "" && (!options.playerColor || moment.turn === options.playerColor);
  // Moments only shift with deeper evals, so the current set sizes the last phase while verifying.
  const countAlternativeSearches = () => getCriticalMoments(moves, scores, ratings).filter(needsAlternative).length;

  // Deep-search count is unknown until the scan ends; assume about a third of the positions.
  let completed = 0;
  let total = fens.length + Math.ceil(fens.length / 3) * VERIFY_COST;
  const reportProgress = () => options.onProgress?.(Math.min(completed, total), total);

  throwIfAborted(options.signal);
  const engine = createEngine();
  const unsubscribe = options.onEngineEvent ? engine.onEvent(options.onEngineEvent) : null;

  try {
    await engine.start({ hashMb: HASH_MB }, options.signal);

    // Backward, so each search reuses the hash of the position after it and sees the game's refutations sooner.
    for (let i = fens.length - 1; i >= 0; i--) {
      reportProgress();
      scores[i] = await analyzeFen(engine, fens[i], SCAN, options.signal);
      completed += 1;
    }

    // A deeper eval can turn a neighbouring move into a suspect, so repeat until nothing new shows up.
    for (
      let pending = getUnverifiedSuspects(moves, scores, verified);
      pending.length > 0;
      pending = getUnverifiedSuspects(moves, scores, verified)
    ) {
      total = completed + pending.length * VERIFY_COST + countAlternativeSearches() * ALTERNATIVE_COST;
      for (const i of pending) {
        reportProgress();
        scores[i] = await analyzeFen(engine, fens[i], VERIFY, options.signal);
        verified.add(i);
        completed += VERIFY_COST;
      }
    }

    // Second line per question, so a close alternative to the best move also counts. The engine is closed
    // right after, so MultiPV is not reset.
    const moments = getCriticalMoments(moves, scores, ratings);
    total = completed + moments.filter(needsAlternative).length * ALTERNATIVE_COST;

    for (const moment of moments) {
      if (!needsAlternative(moment)) {
        criticalMoments.push(moment);
        continue;
      }

      reportProgress();
      const lines = await analyzeTopLines(engine, moment.fen, ALTERNATIVE, options.signal);
      criticalMoments.push(withAlternative(moment, lines, ratings[moment.turn]));
      completed += ALTERNATIVE_COST;
    }

    options.onProgress?.(total, total);
  } finally {
    unsubscribe?.();
    await engine.dispose();
  }

  return {
    moveCount: moves.length,
    depth: VERIFY.depth,
    criticalMoments,
  };
}
