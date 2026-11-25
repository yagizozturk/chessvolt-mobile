import { useEffect } from "react";

import { fetchGameAnalysis } from "@/api/endpoints/game-analysis";
import type { PlatformGame } from "@/api/types/platform-game";
import { usePlatformGamesStore } from "@/features/game-analysis/store/platform-games-store";

const CONCURRENCY = 3;

// ================================================================================================
// Listede "Analyzed" işareti için her oyunun kayıtlı analizi var mı. Toplu bir endpoint yok; oyun başına
// GET /http/game-analysis/{gameId} (sayfa başına 10 oyun, aynı anda 3 istek). Sonuç bellekte tutulur, aynı oyun
// tekrar sorulmaz; analiz kaydedilince analiz ekranı işareti günceller. Hata olursa işaret gösterilmez.
// ================================================================================================
export function useAnalyzedStatus(games: PlatformGame[]) {
  const setAnalyzed = usePlatformGamesStore((store) => store.setAnalyzed);

  useEffect(() => {
    let cancelled = false;
    const known = usePlatformGamesStore.getState().analyzedById;
    const queue = games.filter((game) => known[game.uuid] === undefined).map((game) => game.uuid);

    async function worker() {
      for (let gameId = queue.shift(); gameId && !cancelled; gameId = queue.shift()) {
        try {
          const analysis = await fetchGameAnalysis(gameId);
          if (!cancelled) setAnalyzed(gameId, analysis !== null);
        } catch {
          // İşaret sadece bilgi amaçlı; hata ekranı bozmaz.
        }
      }
    }

    void Promise.all(Array.from({ length: Math.min(CONCURRENCY, queue.length) }, worker));
    return () => {
      cancelled = true;
    };
  }, [games, setAnalyzed]);
}
