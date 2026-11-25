// Kaynak: chessvolt.com/features/game-analysis/utilities/get-review-question-quality.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
import type { CriticalMoment } from "@/api/types/critical-moment";
import type { GameAnalysisMistakeQuality } from "@/api/types/game-analysis-mistake";

/**
 * Quality a critical moment's review question is saved with, or null when the moment gets no question: only the
 * player's own moves with an engine best move do. The DB check constraint only allows mistake | blunder, so a miss
 * is saved as a mistake and keeps its label in the analysis JSON.
 */
export function getReviewQuestionQuality(
  moment: CriticalMoment,
  playerColor: "w" | "b",
): GameAnalysisMistakeQuality | null {
  if (moment.turn !== playerColor || !moment.bestUci.trim()) return null;
  if (moment.quality === "blunder") return "blunder";
  if (moment.quality === "mistake" || moment.quality === "miss") return "mistake";
  return null;
}
