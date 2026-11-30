import { create } from "zustand";

import type { PlatformGame } from "@/api/types/platform-game";

// ================================================================================================
// Web: features/game-analysis/components/platform-games-provider.tsx. Listede yüklenen oyunlar analiz
// ekranına bellekte taşınır (PGN, oyuncular). Ek olarak hangi oyunların daha önce analiz edildiği.
// ================================================================================================

type PlatformGamesStore = {
  gamesById: Record<string, PlatformGame>;
  /** true: sunucuda kayıtlı analiz var; false: yok; anahtar yoksa henüz bilinmiyor. */
  analyzedById: Record<string, boolean>;
  rememberGames: (games: PlatformGame[]) => void;
  setAnalyzed: (gameId: string, analyzed: boolean) => void;
  setAnalyzedMany: (analyzedById: Record<string, boolean>) => void;
  reset: () => void;
};

export const usePlatformGamesStore = create<PlatformGamesStore>()((set) => ({
  gamesById: {},
  analyzedById: {},
  rememberGames: (games) =>
    set((state) => ({
      gamesById: { ...state.gamesById, ...Object.fromEntries(games.map((game) => [game.uuid, game])) },
    })),
  setAnalyzed: (gameId, analyzed) => set((state) => ({ analyzedById: { ...state.analyzedById, [gameId]: analyzed } })),
  setAnalyzedMany: (analyzedById) => set((state) => ({ analyzedById: { ...state.analyzedById, ...analyzedById } })),
  reset: () => set({ gamesById: {}, analyzedById: {} }),
}));
