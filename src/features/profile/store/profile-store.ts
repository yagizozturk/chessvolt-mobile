import { create } from "zustand";

// ================================================================================================
// GET /http/profile sonucu. Tip, API istemcisi eklenince UserProfileData olacak.
// ================================================================================================
type ProfileSnapshot = { onboardingCompleted: boolean };

type ProfileStore = {
  profile: ProfileSnapshot | null;
  setProfile: (profile: ProfileSnapshot | null) => void;
};

export const useProfileStore = create<ProfileStore>()((set) => ({
  profile: null,
  setProfile: (profile) => set({ profile }),
}));
