// Kaynak: chessvolt.com/features/user-sequence-attempt/types/puzzle-attempt-status.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.

/** Matches Postgres enum `public.puzzle_attempt_status`. */
export type PuzzleAttemptStatus = "started" | "completed" | "abandoned" | "failed";
