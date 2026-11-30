import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { AppState } from "react-native";

import { ApiError, NETWORK_ERROR_MESSAGE } from "@/api/api-error";
import { configureApiAuth } from "@/api/client";
import { supabase } from "@/features/auth/services/supabase-client";
import { useAuthStore } from "@/features/auth/store/auth-store";

// ================================================================================================
// Uygulama açılınca bir kez çalışır (root layout):
// 1. onAuthStateChange → auth store. INITIAL_SESSION kalıcı depodaki oturumla gelir.
//    PASSWORD_RECOVERY: sıfırlama linkinden gelen oturum → yeni şifre ekranı.
// 2. Uygulama ön plandayken token yenileme açık, arka plandayken kapalı.
// 3. API istemcisine token kaynağı bağlanır.
// Not: Dinleyicinin içinde supabase.auth çağrısı yapılmaz (Supabase'in kilidiyle kilitlenir).
// ================================================================================================
export function startAuthSession(): () => void {
  const { setSignedIn, setSignedOut } = useAuthStore.getState();

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((event, session) => {
    if (!session) {
      setSignedOut();
      return;
    }
    setSignedIn(session, event === "PASSWORD_RECOVERY" ? { passwordRecovery: true } : undefined);
  });

  if (AppState.currentState === "active") void supabase.auth.startAutoRefresh();
  const appStateSubscription = AppState.addEventListener("change", (state) => {
    if (state === "active") void supabase.auth.startAutoRefresh();
    else void supabase.auth.stopAutoRefresh();
  });

  configureApiAuth({
    getAccessToken: async () => (await supabase.auth.getSession()).data.session?.access_token ?? null,
    refreshAccessToken: async () => {
      const { data, error } = await supabase.auth.refreshSession();
      // Bağlantı koptuysa oturum geçersiz değildir: çıkış yapmak yerine ağ hatası verilir.
      if (error && isAuthRetryableFetchError(error)) throw new ApiError(NETWORK_ERROR_MESSAGE, 0);
      return error ? null : (data.session?.access_token ?? null);
    },
    onUnauthorized: async () => {
      await supabase.auth.signOut({ scope: "local" });
    },
  });

  return () => {
    subscription.unsubscribe();
    appStateSubscription.remove();
  };
}
