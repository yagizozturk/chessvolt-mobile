import { useAuthStore } from "@/features/auth/store/auth-store";
import { type AppRouteState, getAppRouteState } from "@/features/auth/utilities/get-app-route-state";
import { useProfileStore } from "@/features/profile/store/profile-store";

export function useAppRouteState(): AppRouteState {
  const authStatus = useAuthStore((s) => s.status);
  const isPasswordRecovery = useAuthStore((s) => s.isPasswordRecovery);
  const onboardingCompleted = useProfileStore((s) => s.profile?.onboardingCompleted ?? null);

  return getAppRouteState({ authStatus, isPasswordRecovery, onboardingCompleted });
}
