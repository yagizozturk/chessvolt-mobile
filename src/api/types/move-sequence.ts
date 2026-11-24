// Kaynak: chessvolt.com/features/move-sequence/types/move-sequence.ts (MoveSequence)
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
import type { MoveGoals } from "@/api/types/move-goal";

export type MoveSequence = {
  id: string;
  initialFen: string;
  moves: string;
  goals: MoveGoals | null;
  pgn: string | null;
  displayFen: string | null;
  createdAt: string;
  updatedAt: string;
};
