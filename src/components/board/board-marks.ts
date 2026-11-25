import type { Square } from "chess.js";
import type { ImageSourcePropType } from "react-native";

// ================================================================================================
// Kare işaretleri. Web'de chessground custom-*-move sınıfları kareyi geri bildirim rengiyle boyar ve sağ üst
// köşeye bir ikon koyar (assets/chessground.css). Oklar (ipucu, oynanan hamle, diğer iyi hamle) v1.0'da yok;
// onların yerine başlangıç ve hedef kareleri boyanır.
// ================================================================================================

export type BoardMarkTone =
  "selected" | "hint" | "played" | "correct" | "wrong" | "alternative" | "mistake" | "miss" | "blunder";

export type BoardMark = {
  square: Square;
  tone: BoardMarkTone;
  /** Karenin sağ üst köşesindeki ikon (web'deki ::after). */
  icon?: boolean;
};

/** Web chessground.css'teki --feedback-rgb değerleri (yarı saydam dolgu). */
export const MARK_COLORS: Record<BoardMarkTone, string> = {
  selected: "rgba(20, 85, 30, 0.5)",
  hint: "rgba(250, 204, 21, 0.55)",
  played: "rgba(220, 38, 38, 0.32)",
  correct: "rgba(22, 163, 74, 0.55)",
  wrong: "rgba(220, 38, 38, 0.55)",
  alternative: "rgba(34, 197, 94, 0.5)",
  mistake: "rgba(249, 115, 22, 0.5)",
  miss: "rgba(244, 63, 94, 0.5)",
  blunder: "rgba(220, 38, 38, 0.5)",
};

/** Aynı karede birden çok işaret varsa önce gelen kazanır. */
export const MARK_PRIORITY: BoardMarkTone[] = [
  "correct",
  "wrong",
  "alternative",
  "blunder",
  "miss",
  "mistake",
  "hint",
  "played",
  "selected",
];

export const MARK_ICONS: Partial<Record<BoardMarkTone, ImageSourcePropType>> = {
  correct: require("../../../assets/images/tag/icon-good.png"),
  wrong: require("../../../assets/images/tag/icon-miss.png"),
  alternative: require("../../../assets/images/tag/icon-good.png"),
  mistake: require("../../../assets/images/tag/icon-mistake.png"),
  miss: require("../../../assets/images/tag/icon-miss.png"),
  blunder: require("../../../assets/images/tag/icon-blunder.png"),
};

/** UCI'den kareler: "e7e8q" → { from: "e7", to: "e8" }. */
export function parseUciSquares(uci: string | null | undefined): { from: Square; to: Square } | null {
  if (!uci || !/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)) return null;
  return { from: uci.slice(0, 2) as Square, to: uci.slice(2, 4) as Square };
}
