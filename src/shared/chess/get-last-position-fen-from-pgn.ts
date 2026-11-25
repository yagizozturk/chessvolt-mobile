// Kaynak: chessvolt.com/lib/chess/getLastPositionFenFromPgn.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
import { Chess } from "chess.js";

import { normalizeLichessPgnComments } from "@/shared/chess/parse-pgn-visual-comments";

// ================================================================================================
// PGN in son hamlesindeki FEN pozisyonunu döndürür.
// ================================================================================================
export function getLastPositionFenFromPgn(pgn: string): string | null {
  try {
    const game = new Chess();
    game.loadPgn(normalizeLichessPgnComments(pgn));
    return game.fen();
  } catch {
    return null;
  }
}
