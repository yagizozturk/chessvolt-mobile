// Kaynak: chessvolt.com/features/game-analysis/types/game-analysis-response-data.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
import type { CriticalMoment } from "@/api/types/critical-moment";

export type GameAnalysisResponseData = {
  moveCount: number;
  depth: number;
  criticalMoments: CriticalMoment[];
};
