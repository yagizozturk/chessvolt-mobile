import { useEffect } from "react";

import { MAX_ANALYZED_GAME_IDS, fetchAnalyzedGames } from "@/api/endpoints/game-analysis";
import type { PlatformGame } from "@/api/types/platform-game";
import { usePlatformGamesStore } from "@/features/game-analysis/store/platform-games-store";

// ================================================================================================
// Listede "Analyzed" işareti (mobile-api.md → Analyzing a game): listedeki oyunların kimlikleri tek
// GET /http/game-analysis/analyzed?gameIds=… isteğiyle sorulur (50'den fazlaysa 50'lik parçalar). Liste her
// değiştiğinde (yenileme, sonraki sayfa) tekrar sorulur; böylece web'de yapılan analizler de işaretlenir.
// Analiz kaydedilince analiz ekranı işareti hemen günceller. Hata olursa işaret gösterilmez.
// ================================================================================================
export function useAnalyzedStatus(games: PlatformGame[]) {
  const setAnalyzedMany = usePlatformGamesStore((store) => store.setAnalyzedMany);

  useEffect(() => {
    const gameIds = [...new Set(games.map((game) => game.uuid))];
    if (gameIds.length === 0) return;
    let cancelled = false;

    for (let start = 0; start < gameIds.length; start += MAX_ANALYZED_GAME_IDS) {
      fetchAnalyzedGames(gameIds.slice(start, start + MAX_ANALYZED_GAME_IDS))
        .then((analyzed) => {
          if (!cancelled) setAnalyzedMany(analyzed);
        })
        .catch(() => {
          // İşaret sadece bilgi amaçlı; hata ekranı bozmaz.
        });
    }

    return () => {
      cancelled = true;
    };
  }, [games, setAnalyzedMany]);
}
