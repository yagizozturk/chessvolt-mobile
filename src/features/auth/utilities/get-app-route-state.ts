import type { AuthStatus } from "@/features/auth/store/auth-store";

// ================================================================================================
// Root layout'taki Stack.Protected guard'larının tek kaynağı.
// - oturum yok → (auth)
// - şifre sıfırlama oturumu → reset-password
// - oturum var, profil henüz yok (yükleniyor ya da hata) → loading
// - onboardingCompleted === false → onboarding
// - aksi halde → (tabs)
// ================================================================================================
export type AppRouteState = "loading" | "signed-out" | "password-recovery" | "onboarding" | "app";

type AppRouteInput = {
  authStatus: AuthStatus;
  isPasswordRecovery: boolean;
  onboardingCompleted: boolean | null;
};

export function getAppRouteState({
  authStatus,
  isPasswordRecovery,
  onboardingCompleted,
}: AppRouteInput): AppRouteState {
  if (authStatus === "initializing") return "loading";
  if (authStatus === "signed-out") return "signed-out";
  if (isPasswordRecovery) return "password-recovery";
  if (onboardingCompleted === null) return "loading";
  return onboardingCompleted ? "app" : "onboarding";
}
