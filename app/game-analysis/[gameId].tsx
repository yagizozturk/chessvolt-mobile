import { useLocalSearchParams } from "expo-router";

import { AnalysisEngineProvider } from "@/engine/analysis-engine-provider";
import { GameReviewScreen } from "@/features/game-analysis/components/game-review-screen";

// Oyun analizi ve hata çözme. ?mistakeId= o hatayla başlar; ?from=tracker Volt Tracker'dan açıldığını belirtir.
// Motor (gizli WebView) sadece bu ekranda ve sadece analiz sırasında yüklüdür.
export default function GameAnalysisRoute() {
  const { gameId, mistakeId, from } = useLocalSearchParams<{ gameId: string; mistakeId?: string; from?: string }>();

  return (
    <AnalysisEngineProvider>
      <GameReviewScreen
        key={gameId}
        gameId={gameId}
        initialMistakeId={mistakeId ?? null}
        origin={from === "tracker" ? "tracker" : "analysis"}
      />
    </AnalysisEngineProvider>
  );
}
