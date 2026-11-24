import { create } from "zustand";

import type { UserProfileData } from "@/api/types/user-profile";

// ================================================================================================
// GET /http/profile sonucu. Root layout'taki yönlendirme onboardingCompleted'a bakar.
// status "error": profil okunamadı (ağ/sunucu); loading ekranı tekrar dene ve çıkış sunar.
// ================================================================================================
type ProfileStatus = "idle" | "loading" | "ready" | "error";

type ProfileStore = {
  profile: UserProfileData | null;
  status: ProfileStatus;
  error: string | null;
  setLoading: () => void;
  setProfile: (profile: UserProfileData) => void;
  patchProfile: (patch: Partial<UserProfileData>) => void;
  setError: (error: string) => void;
  reset: () => void;
};

export const useProfileStore = create<ProfileStore>()((set) => ({
  profile: null,
  status: "idle",
  error: null,
  setLoading: () => set({ status: "loading", error: null }),
  setProfile: (profile) => set({ profile, status: "ready", error: null }),
  patchProfile: (patch) => set((state) => (state.profile ? { profile: { ...state.profile, ...patch } } : state)),
  setError: (error) => set({ status: "error", error }),
  reset: () => set({ profile: null, status: "idle", error: null }),
}));
