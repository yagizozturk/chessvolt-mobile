import { create } from "zustand";

// ================================================================================================
// Oturum durumu. Supabase bağlanınca (Faz 1 / Commit 4) session burada tutulacak.
// "initializing": kalıcı depodaki oturum henüz okunmadı.
// isPasswordRecovery: şifre sıfırlama linkiyle açılan oturum; kullanıcı yeni şifre ekranına gider.
// ================================================================================================
export type AuthStatus = "initializing" | "signed-out" | "signed-in";

type AuthStore = {
  status: AuthStatus;
  isPasswordRecovery: boolean;
  setStatus: (status: AuthStatus) => void;
  setPasswordRecovery: (isPasswordRecovery: boolean) => void;
};

export const useAuthStore = create<AuthStore>()((set) => ({
  status: "signed-out",
  isPasswordRecovery: false,
  setStatus: (status) => set({ status }),
  setPasswordRecovery: (isPasswordRecovery) => set({ isPasswordRecovery }),
}));
