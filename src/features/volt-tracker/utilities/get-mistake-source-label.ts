// Kaynak (uyarlama): chessvolt.com/features/user-favorites/components/user-favorite-game-analysis-mistakes.tsx
// (getSourcePlatform, sourceLabel). Web'de bileşen dosyasının içinde; mobilde ayrı yardımcı.
// Hata kaydının source alanı oyunun platformu: "chesscom" | "lichess" (mobile-api.md → Game analysis).
import type { GameAnalysisSource } from "@/api/types/game-analysis-source";

export function getSourcePlatform(source: string): GameAnalysisSource | null {
  const normalizedSource = source.toLowerCase();
  if (normalizedSource.includes("lichess")) return "lichess";
  if (normalizedSource.includes("chess-com") || normalizedSource.includes("chesscom")) return "chesscom";
  return null;
}

export function getMistakeSourceLabel(source: string): string {
  const platform = getSourcePlatform(source);
  if (platform === "lichess") return "lichess";
  if (platform === "chesscom") return "chess.com";
  return source;
}
