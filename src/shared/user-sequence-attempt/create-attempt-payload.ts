// Kaynak: chessvolt.com/features/user-sequence-attempt/utilities/create-attempt-payload.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
import { computeSequenceAttemptAccuracy } from "@/shared/user-sequence-attempt/compute-sequence-attempt-accuracy";
import type { MoveSequenceCompleteDialogStats } from "@/shared/user-sequence-attempt/sequence-complete-dialog-stats";

export function createAttemptPayload(
  correctMoveCount: number,
  wrongMoveCount: number,
  hintCount: number,
  maxCorrectStreak: number,
  durationMs: number | null,
) {
  return {
    correctMoveCount,
    wrongMoveCount,
    hintCount,
    maxCorrectStreak,
    durationMs,
  };
}

export type AttemptPayload = ReturnType<typeof createAttemptPayload>;

export function createSequenceCompleteStats(payload: AttemptPayload): MoveSequenceCompleteDialogStats {
  return {
    accuracyPercent: computeSequenceAttemptAccuracy(payload),
    maxCorrectStreak: payload.maxCorrectStreak,
    durationMs: payload.durationMs,
  };
}
