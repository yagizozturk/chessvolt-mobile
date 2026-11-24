// Kaynak: chessvolt.com/features/game-analysis/types/game-analysis-with-mistakes.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
import type { CriticalMoment } from "@/api/types/critical-moment";
import type { GameAnalysisMistake } from "@/api/types/game-analysis-mistake";

export type GameAnalysisWithMistakes = {
  moveCount: number;
  criticalMoments: CriticalMoment[];
  questions: GameAnalysisMistake[];
  favoritedMistakeIds: string[];
};
