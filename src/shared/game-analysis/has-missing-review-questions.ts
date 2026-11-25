// Kaynak: chessvolt.com/features/game-analysis/utilities/has-missing-review-questions.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
import type { GameAnalysisWithMistakes } from "@/api/types/game-analysis-with-mistakes";
import { getReviewQuestionQuality } from "@/shared/game-analysis/get-review-question-quality";

/**
 * True when the analysis has the player's mistakes but none of them was saved as a question, as a failed save can
 * leave it. Such a game would read as "no mistakes", so it is offered for analysis again.
 */
export function hasMissingReviewQuestions(
  analysis: Pick<GameAnalysisWithMistakes, "criticalMoments" | "questions">,
  playerColor: "w" | "b" | null,
): boolean {
  if (!playerColor || analysis.questions.length > 0) return false;
  return analysis.criticalMoments.some((moment) => getReviewQuestionQuality(moment, playerColor) !== null);
}
