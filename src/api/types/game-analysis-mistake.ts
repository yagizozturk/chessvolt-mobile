// Kaynak: chessvolt.com/features/game-analysis-mistakes/types/game-analysis-mistake.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.

export type GameAnalysisMistakeQuality = "mistake" | "blunder";

export type GameAnalysisMistake = {
  id: string;
  userId: string;
  gameAnalysisId: string | null;
  moveSequenceId: string | null;
  gameId: string;
  source: string;
  title: string;
  ply: number;
  quality: GameAnalysisMistakeQuality;
  createdAt: string;
  updatedAt: string;
};
