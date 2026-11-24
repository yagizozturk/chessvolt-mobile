// Kaynak: chessvolt.com/features/puzzle/types/puzzle.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
import type { MoveSequence } from "@/api/types/move-sequence";

export type Puzzle = {
  id: string;
  gameId: string | null;
  sourceId: string | null;
  source: string | null;
  title: string;
  rating: number | null;
  popularity: number | null;
  isActive: boolean;
  moveSequence: MoveSequence;
  createdAt: string;
};
