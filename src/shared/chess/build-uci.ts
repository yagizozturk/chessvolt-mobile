// Kaynak: chessvolt.com/lib/chess/buildUci.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
import type { Chess } from "chess.js";

import { getPromotionPiece } from "@/shared/chess/get-promotion-piece";
import { DEFAULT_PROMOTION_PIECE } from "@/shared/constants/chess";

export function buildUci(from: string, to: string, promotion?: string): string {
  return `${from}${to}${promotion ?? ""}`;
}

export function buildMoveUci(
  game: Chess,
  from: string,
  to: string,
  promotionPiece: string = DEFAULT_PROMOTION_PIECE,
): string {
  const promotion = getPromotionPiece(game, from, to, promotionPiece);
  return buildUci(from, to, promotion);
}
