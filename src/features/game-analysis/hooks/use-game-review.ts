import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import { useCallback, useEffect, useRef, useState } from "react";

import { getErrorMessage } from "@/api/api-error";
import { fetchGameAnalysis, saveLocalAnalysis } from "@/api/endpoints/game-analysis";
import type { GameAnalysisResponseData } from "@/api/types/game-analysis-response-data";
import type { GameAnalysisWithMistakes } from "@/api/types/game-analysis-with-mistakes";
import type { PlatformGame } from "@/api/types/platform-game";
import { useCreateAnalysisEngine } from "@/engine/analysis-engine-provider";
import { isAbortError, isEngineError } from "@/engine/engine-error";
import { usePlatformGamesStore } from "@/features/game-analysis/store/platform-games-store";
import { analyzePgnWithStockfish } from "@/features/game-analysis/utilities/analyze-pgn-with-stockfish";
import { getPlayerColorFromPgn } from "@/shared/chess/get-player-color-from-pgn";

// ================================================================================================
// Bir oyunun analiz akışı (web: game-analysis-controller.tsx → getSavedGameAnalysis / analyzeWithStockfish).
//   1. GET /http/game-analysis/{gameId}. Kayıt varsa gösterilir.
//   2. Yoksa ve oyun elimizdeyse cihazda analiz kendiliğinden başlar (web'de "Analyze Game" düğmesi var;
//      mobilde oyuna dokunmak bu isteği zaten belirtiyor). İptal edilirse düğme görünür.
//   3. POST /http/game-analysis/analyze-game/stockfish. Kayıt başarısız olursa analiz sonucu bellekte kalır ve
//      sadece kayıt tekrar denenir.
// Analiz sırasında ekran kapanmaz (expo-keep-awake). Ekrandan çıkınca analiz iptal edilir ve motor kapanır.
// ================================================================================================

export type AnalysisProgress = { completed: number; total: number; startedAt: number };

export type GameReviewPhase =
  | { type: "checking" }
  | { type: "check-failed"; message: string }
  | { type: "ready"; analysis: GameAnalysisWithMistakes }
  | { type: "not-analyzed" }
  | { type: "unavailable" }
  | { type: "analyzing"; progress: AnalysisProgress }
  | { type: "saving" }
  | { type: "save-failed"; message: string }
  | { type: "analysis-failed"; message: string };

const KEEP_AWAKE_TAG = "game-analysis";

/** Motor hatası → kullanıcıya gösterilecek metin. */
function getAnalysisErrorMessage(error: unknown): string {
  if (isEngineError(error)) {
    switch (error.code) {
      case "failed":
        return "The analysis stopped because the system closed the chess engine. This can happen when the app stays in the background for a long time. Start the analysis again.";
      case "search-timeout":
        return "The chess engine took too long on a position. Start the analysis again.";
      case "start-timeout":
      case "unavailable":
        return "The chess engine could not start. Start the analysis again.";
      case "no-score":
        return "The chess engine returned no evaluation. Start the analysis again.";
      default:
        return error.message;
    }
  }
  return error instanceof Error && error.message ? error.message : "Local analysis failed";
}

export function useGameReview({
  gameId,
  game,
  username,
}: {
  gameId: string;
  game: PlatformGame | undefined;
  username: string;
}) {
  const createEngine = useCreateAnalysisEngine();
  const setAnalyzed = usePlatformGamesStore((store) => store.setAnalyzed);
  const [phase, setPhase] = useState<GameReviewPhase>({ type: "checking" });
  const abortRef = useRef<AbortController | null>(null);
  const resultRef = useRef<GameAnalysisResponseData | null>(null);
  const mountedRef = useRef(true);

  const save = useCallback(
    async (analysis: GameAnalysisResponseData) => {
      if (!game) return;
      setPhase({ type: "saving" });
      try {
        const saved = await saveLocalAnalysis({ gameId: game.uuid, pgn: game.pgn, analysis, username });
        if (!mountedRef.current) return;
        resultRef.current = null;
        setAnalyzed(gameId, true);
        setPhase({ type: "ready", analysis: saved });
      } catch (error) {
        if (!mountedRef.current) return;
        setPhase({ type: "save-failed", message: getErrorMessage(error, "Could not save the analysis.") });
      }
    },
    [game, gameId, setAnalyzed, username],
  );

  const analyze = useCallback(async () => {
    if (!game || abortRef.current) return;
    const controller = new AbortController();
    abortRef.current = controller;
    const startedAt = Date.now();
    setPhase({ type: "analyzing", progress: { completed: 0, total: 0, startedAt } });
    void activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => undefined);

    try {
      const result = await analyzePgnWithStockfish(createEngine, game.pgn, {
        signal: controller.signal,
        playerColor: getPlayerColorFromPgn(game.pgn, username),
        onProgress: (completed, total) => {
          if (!controller.signal.aborted) setPhase({ type: "analyzing", progress: { completed, total, startedAt } });
        },
        onEngineEvent: (event) => {
          if (__DEV__ && event.type !== "info-string") console.log("[engine]", JSON.stringify(event));
        },
      });
      if (controller.signal.aborted) return;
      resultRef.current = result;
      await save(result);
    } catch (error) {
      if (controller.signal.aborted || isAbortError(error)) return;
      if (mountedRef.current) setPhase({ type: "analysis-failed", message: getAnalysisErrorMessage(error) });
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => undefined);
    }
  }, [createEngine, game, save, username]);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setPhase({ type: "not-analyzed" });
  }, []);

  const retrySave = useCallback(() => {
    if (resultRef.current) void save(resultRef.current);
  }, [save]);

  const check = useCallback(async () => {
    setPhase({ type: "checking" });
    try {
      const saved = await fetchGameAnalysis(gameId);
      if (!mountedRef.current) return;
      setAnalyzed(gameId, saved !== null);
      if (saved) {
        setPhase({ type: "ready", analysis: saved });
        return;
      }
      // Kayıt yok: web gibi oyun bellekte değilse (PGN yok) analiz edilemez.
      if (!game) {
        setPhase({ type: "unavailable" });
        return;
      }
      void analyze();
    } catch (error) {
      if (mountedRef.current) setPhase({ type: "check-failed", message: getErrorMessage(error) });
    }
    // analyze kasıtlı olarak bağımlılık değil: sadece ilk kontrol sonunda bir kez başlatılır.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game, gameId, setAnalyzed]);

  useEffect(() => {
    mountedRef.current = true;
    void check();
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
      abortRef.current = null;
      deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => undefined);
    };
  }, [check]);

  return { phase, analyze, cancel, retrySave, retryCheck: check, canAnalyze: game !== undefined };
}
