// Kaynak: chessvolt.com/features/profile/types/user-profile.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
import type { ProfileRole } from "@/api/types/profile";

export type UserProfileData = {
  username: string | null;
  email: string | null;
  avatarUrl: string | null;
  role: ProfileRole;
  onboardingCompleted: boolean;
  initialRating: number | null;
  currentRating: number | null;
  chesscomUsername: string | null;
  lichessUsername: string | null;
};
