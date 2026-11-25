// Kaynak: chessvolt.com/features/game-analysis/utilities/get-mistakes-by-ply.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
import type { CriticalMoment } from "@/api/types/critical-moment";
import type { GameAnalysisMistake } from "@/api/types/game-analysis-mistake";
import type { GameAnalysisWithMistakes } from "@/api/types/game-analysis-with-mistakes";

export type PlayableQuestion = {
  mistake: GameAnalysisMistake;
  moment: CriticalMoment;
};

export function getMistakesByPly(analysis: GameAnalysisWithMistakes): PlayableQuestion[] {
  const momentByPly = new Map(analysis.criticalMoments.map((moment) => [moment.ply, moment]));

  return analysis.questions.flatMap((mistake) => {
    const moment = momentByPly.get(mistake.ply);
    if (!moment?.bestUci.trim()) return [];
    return [{ mistake, moment }];
  });
}
