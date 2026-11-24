import type { Session } from "@supabase/supabase-js";
import { create } from "zustand";

// ================================================================================================
// Oturum durumu. Tek yazar: auth-session.ts içindeki onAuthStateChange dinleyicisi.
// "initializing": kalıcı depodaki oturum henüz okunmadı (INITIAL_SESSION bekleniyor).
// isPasswordRecovery: şifre sıfırlama linkiyle açılan oturum; kullanıcı yeni şifre ekranına gider.
// ================================================================================================
export type AuthStatus = "initializing" | "signed-out" | "signed-in";

type AuthStore = {
  status: AuthStatus;
  session: Session | null;
  isPasswordRecovery: boolean;
  setSignedIn: (session: Session, options?: { passwordRecovery?: boolean }) => void;
  setSignedOut: () => void;
};

export const useAuthStore = create<AuthStore>()((set) => ({
  status: "initializing",
  session: null,
  isPasswordRecovery: false,
  setSignedIn: (session, options) =>
    set((state) => ({
      status: "signed-in",
      session,
      isPasswordRecovery: options?.passwordRecovery ?? state.isPasswordRecovery,
    })),
  setSignedOut: () => set({ status: "signed-out", session: null, isPasswordRecovery: false }),
}));
