// Kaynak: chessvolt.com/features/openings/types/opening-variant.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
import type { MoveSequence } from "@/api/types/move-sequence";

export type { MoveGoal, MoveGoals } from "@/api/types/move-goal";

export type OpeningVariant = {
  id: string;
  openingId: string;
  sortKey: number;
  title: string | null;
  description: string | null;
  initialPly: number;
  moveSequence: MoveSequence;
  createdAt: string;
};
