import { api } from "@/api/client";
import type {
  AnalyzedGamesData,
  ChessComGamesData,
  LichessGamesData,
  SaveLocalAnalysisBody,
} from "@/api/types/endpoints";
import type { GameAnalysisWithMistakes } from "@/api/types/game-analysis-with-mistakes";

// GET /http/game-analysis/chesscom-games: en yeni 10 oyun; offset 10, 20, … sonraki sayfalar.
export function fetchChessComGames(username: string, offset = 0): Promise<ChessComGamesData> {
  const query = `username=${encodeURIComponent(username)}&offset=${offset}`;
  return api.get<ChessComGamesData>(`/http/game-analysis/chesscom-games?${query}`);
}

// GET /http/game-analysis/lichess-games: en yeni 10 oyun, sayfalama yok. Ham Lichess nesneleri.
export function fetchLichessGames(username: string): Promise<LichessGamesData> {
  return api.get<LichessGamesData>(`/http/game-analysis/lichess-games?username=${encodeURIComponent(username)}`);
}

// GET /http/game-analysis/{gameId}: kayıtlı analiz; oyun hiç analiz edilmediyse null (yine 200).
export function fetchGameAnalysis(gameId: string): Promise<GameAnalysisWithMistakes | null> {
  return api.get<GameAnalysisWithMistakes | null>(`/http/game-analysis/${encodeURIComponent(gameId)}`);
}

// GET /http/game-analysis/analyzed?gameIds=: listedeki oyunların kayıtlı analizi var mı, tek istekte.
// En fazla 50 kimlik (MAX_ANALYZED_GAME_IDS). Yanıtta istenen her kimlik için bir anahtar vardır.
export const MAX_ANALYZED_GAME_IDS = 50;

export function fetchAnalyzedGames(gameIds: string[]): Promise<AnalyzedGamesData> {
  const query = gameIds.map(encodeURIComponent).join(",");
  return api.get<AnalyzedGamesData>(`/http/game-analysis/analyzed?gameIds=${query}`);
}

// POST /http/game-analysis/analyze-game/stockfish: cihazda yapılan analizi kaydeder, hataları username için
// oluşturur ve GET ile aynı şekli döner. Aynı oyun için tekrar çağrılırsa analiz değişir.
export function saveLocalAnalysis(body: SaveLocalAnalysisBody): Promise<GameAnalysisWithMistakes> {
  return api.post<GameAnalysisWithMistakes>("/http/game-analysis/analyze-game/stockfish", body);
}
