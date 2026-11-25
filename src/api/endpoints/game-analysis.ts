import { api } from "@/api/client";
import type { ChessComGamesData, LichessGamesData, SaveLocalAnalysisBody } from "@/api/types/endpoints";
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

// POST /http/game-analysis/analyze-game/stockfish: cihazda yapılan analizi kaydeder, hataları username için
// oluşturur ve GET ile aynı şekli döner. Aynı oyun için tekrar çağrılırsa analiz değişir.
export function saveLocalAnalysis(body: SaveLocalAnalysisBody): Promise<GameAnalysisWithMistakes> {
  return api.post<GameAnalysisWithMistakes>("/http/game-analysis/analyze-game/stockfish", body);
}
