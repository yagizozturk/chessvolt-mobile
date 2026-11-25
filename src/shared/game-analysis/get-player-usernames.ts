// Kaynak: chessvolt.com/features/game-analysis/utilities/get-player-usernames.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
import type { GamePlayer } from "@/api/types/game-player";
import type { PlatformGame } from "@/api/types/platform-game";

export function getPlayerUsernames(game: PlatformGame, usernameSearched: string) {
  const searched = usernameSearched.trim().toLowerCase();
  const youAreWhite = Boolean(searched) && game.white.username.toLowerCase() === searched;
  const youAreBlack = Boolean(searched) && game.black.username.toLowerCase() === searched;
  const opponent: GamePlayer | null = youAreWhite ? game.black : youAreBlack ? game.white : null;

  return { youAreWhite, youAreBlack, opponent };
}
