// Kaynak: chessvolt.com/features/user-sequence-attempt/types/sequence-complete-dialog-stats.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
export type MoveSequenceCompleteDialogStats = {
  accuracyPercent: number | null;
  maxCorrectStreak: number;
  durationMs: number | null;
};
