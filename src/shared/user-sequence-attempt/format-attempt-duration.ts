// Kaynak: chessvolt.com/features/user-sequence-attempt/utilities/format-attempt-duration.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
export function formatAttemptDurationMs(durationMs: number | null): string | null {
  if (durationMs == null || durationMs < 0) return null;

  const totalSeconds = Math.floor(durationMs / 1000);
  if (totalSeconds < 60) return `${totalSeconds}s`;

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return seconds > 0 ? `${minutes}m ${seconds}s` : `${minutes}m`;
}
