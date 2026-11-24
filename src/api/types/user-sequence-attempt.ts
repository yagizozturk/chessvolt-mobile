// Kaynak: chessvolt.com/features/user-sequence-attempt/types/user-sequence-attempt.ts (SequenceAttemptStats, SequenceAttemptCounters)
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
import type { PuzzleAttemptStatus } from "@/api/types/puzzle-attempt-status";

export type SequenceAttemptStats = {
  sequenceId: string;
  status: PuzzleAttemptStatus;
  isCompleted: boolean;
  correctMoveCount: number;
  wrongMoveCount: number;
  hintCount: number;
  maxCorrectStreak: number;
  durationMs: number | null;
};

/** Totals for the attempt so far; missing values keep what is stored. */
export type SequenceAttemptCounters = {
  durationMs?: number | null;
  correctMoveCount?: number;
  wrongMoveCount?: number;
  hintCount?: number;
  maxCorrectStreak?: number;
};
