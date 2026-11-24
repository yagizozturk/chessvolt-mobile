// Kaynak: chessvolt.com/features/move-sequence/types/move-goal.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
import type { MoveVisual } from "@/api/types/move-visual";

export type MoveGoal = {
  ply: number;
  move: string;
  title: string;
  visuals: MoveVisual[];
  strategy: string;
  takeaway: string;
  checkpointMessage: string;
  isCompleted: boolean;
};

export type MoveGoals = {
  mainIdea: string;
  plys: MoveGoal[];
};
