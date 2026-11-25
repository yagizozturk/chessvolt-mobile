// Kaynak: chessvolt.com/features/game-analysis/utilities/get-game-result.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
import type { PlatformGame } from "@/api/types/platform-game";
import { getPlayerUsernames } from "@/shared/game-analysis/get-player-usernames";

export function getGameResult(game: PlatformGame, searchedUsername: string): string {
  const { youAreWhite, youAreBlack } = getPlayerUsernames(game, searchedUsername);
  if (youAreWhite) return game.white.result;
  if (youAreBlack) return game.black.result;
  return game.white.result;
}
