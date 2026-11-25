// Kaynak: chessvolt.com/features/game-analysis/utilities/get-imported-game-display-info.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
import { Chess } from "chess.js";

import { getLastPositionFenFromPgn } from "@/shared/chess/get-last-position-fen-from-pgn";

const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

// ================================================================================================
// PGN in son hamlesindeki FEN pozisyonunu döndürür.
// ================================================================================================
export function getImportedGameDisplayFen(pgn: string): string {
  return getLastPositionFenFromPgn(pgn) ?? START_FEN;
}

// ================================================================================================
// PGN in hamle sayısını döndürür.
// ================================================================================================
export function getImportedGameMoveCountLabel(pgn: string): string | null {
  try {
    const game = new Chess();
    game.loadPgn(pgn.trim(), { strict: false });
    const fullMoves = Math.ceil(game.history().length / 2);
    if (fullMoves <= 0) return null;
    return `${fullMoves} ${fullMoves === 1 ? "move" : "moves"}`;
  } catch {
    return null;
  }
}
