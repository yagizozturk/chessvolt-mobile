import { useEffect, useRef } from "react";

import { startAuthSession } from "@/features/auth/services/auth-session";
import { useAuthStore } from "@/features/auth/store/auth-store";
import { usePlatformGamesStore } from "@/features/game-analysis/store/platform-games-store";
import { loadProfile } from "@/features/profile/services/profile-service";
import { useProfileStore } from "@/features/profile/store/profile-store";

// ================================================================================================
// Root layout'ta çağrılır. Oturumu başlatır; her yeni kullanıcı için profili bir kez yükler,
// çıkışta temizler. Şifre sıfırlama oturumunda profil yüklenmez (sadece yeni şifre belirlenir).
// Hata sonrası tekrar deneme loading ekranından loadProfile() ile yapılır.
// ================================================================================================
export function useAuthBootstrap() {
  const authStatus = useAuthStore((s) => s.status);
  const userId = useAuthStore((s) => s.session?.user.id ?? null);
  const isPasswordRecovery = useAuthStore((s) => s.isPasswordRecovery);
  const loadedForUserId = useRef<string | null>(null);

  useEffect(() => startAuthSession(), []);

  useEffect(() => {
    if (authStatus === "signed-out") {
      loadedForUserId.current = null;
      useProfileStore.getState().reset();
      usePlatformGamesStore.getState().reset();
      return;
    }
    if (authStatus !== "signed-in" || isPasswordRecovery || !userId) return;
    if (loadedForUserId.current === userId) return;

    loadedForUserId.current = userId;
    useProfileStore.getState().reset();
    usePlatformGamesStore.getState().reset();
    void loadProfile();
  }, [authStatus, isPasswordRecovery, userId]);
}
