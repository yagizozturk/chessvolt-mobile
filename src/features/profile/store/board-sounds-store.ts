import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

// ================================================================================================
// Web: lib/shared/store/board-sounds-store.ts. Ayar sunucuya gitmez, cihazda tutulur.
// Aynı anahtar adı ve varsayılan (açık); web'deki localStorage yerine AsyncStorage.
// ================================================================================================
type BoardSoundsStore = {
  enabled: boolean;
  setEnabled: (enabled: boolean) => void;
  toggle: () => void;
};

export const useBoardSoundsStore = create<BoardSoundsStore>()(
  persist(
    (set, get) => ({
      enabled: true,
      setEnabled: (enabled) => set({ enabled }),
      toggle: () => set({ enabled: !get().enabled }),
    }),
    { name: "chessvolt-board-sounds", storage: createJSONStorage(() => AsyncStorage) },
  ),
);
