import { ApiError, getErrorMessage } from "@/api/api-error";

const PLATFORM_LABEL = { chesscom: "Chess.com", lichess: "Lichess" } as const;

/**
 * Oyun listesi hatası, kullanıcıya gösterilecek metin. Sunucu Chess.com / Lichess durum kodunu aynen geçirir
 * (mobile-api.md → chesscom-games / lichess-games); 429 ve 502 metinleri onboarding'dekiyle aynı tonda.
 */
export function getGameListErrorMessage(error: unknown, source: "chesscom" | "lichess", username: string): string {
  const platform = PLATFORM_LABEL[source];
  if (error instanceof ApiError) {
    if (error.status === 429)
      return `${platform} is handling too many requests right now. Wait a moment and try again.`;
    if (error.status === 502) return `Could not reach ${platform} right now. Try again later.`;
    if (error.status === 404)
      return `We could not find the ${platform} username "${username}". Check it in your profile.`;
  }
  return getErrorMessage(error);
}
