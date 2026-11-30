import { useLocalSearchParams } from "expo-router";

import { AppErrorScreen } from "@/components/app-error-screen/app-error-screen";
import { AnalysisEngineProvider } from "@/engine/analysis-engine-provider";
import { GameReviewScreen } from "@/features/game-analysis/components/game-review-screen";

// Analiz ekranındaki bir hata sadece bu ekranı etkiler; "Go back" ile listeye dönülür.
export { AppErrorScreen as ErrorBoundary };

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
