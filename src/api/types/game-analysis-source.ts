// Kaynak: chessvolt.com/features/game-analysis/types/game-analysis-source.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.

export type GameAnalysisSource = "chesscom" | "lichess";

export function isGameAnalysisSource(value: unknown): value is GameAnalysisSource {
  return value === "chesscom" || value === "lichess";
}
