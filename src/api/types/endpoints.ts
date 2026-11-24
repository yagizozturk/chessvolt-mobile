// Kaynak: chessvolt.com/docs/mobile-api.md (request body ve yanıt "data" tipleri; route handler'lar app/http/**)
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
import type { UserProfileData } from "@/api/types/user-profile";

// PATCH /http/profile/username
export type UpdateUsernameBody = {
  username: string; // trimmed; 1–50 characters after trimming
};
export type UpdateUsernameData = { username: string };

// PATCH /http/profile/platform-usernames
export type UpdatePlatformUsernamesBody = {
  chesscomUsername: string | null; // trimmed; "" or null unlinks; max 50 characters
  lichessUsername: string | null; // trimmed; "" or null unlinks; max 50 characters
};
export type UpdatePlatformUsernamesData = { chesscomUsername: string | null; lichessUsername: string | null };

// POST /http/onboarding/complete
export type CompleteOnboardingBody = {
  chesscomUsername?: string | null; // omit, null or "" to skip
  lichessUsername?: string | null;
};
export type CompleteOnboardingData = {
  onboardingCompleted: true;
  profile: UserProfileData | null; // the updated profile (null only if reading it back failed)
};

// DELETE /http/account
export type DeleteAccountData = { deleted: true };
