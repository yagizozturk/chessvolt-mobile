import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";

import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import type { AnalysisProgress as Progress } from "@/features/game-analysis/hooks/use-game-review";
import { colors, fontSize, radius, spacing } from "@/theme";

/** Kalan süre tahmini için en az bu kadar ilerleme ve süre gerekir. */
const ESTIMATE_MIN_FRACTION = 0.05;
const ESTIMATE_MIN_ELAPSED_MS = 8_000;

function formatRemaining(ms: number) {
  const minutes = Math.round(ms / 60_000);
  if (minutes < 1) return "Less than a minute left";
  return minutes === 1 ? "About 1 minute left" : `About ${minutes} minutes left`;
}

// ================================================================================================
// Cihazda analiz ilerlemesi (web: Progress + "Evaluating via Stockfish. Large games can take a while...").
// "Move X / Y": algoritmanın ağırlıklı ilerlemesi tam hamle sayısına çevrilir (derin aramalar sona doğru yoğunlaşır).
// Kalan süre geçen süreden tahmin edilir; toplam iş verify aşamasında değişebildiği için yaklaşıktır.
// ================================================================================================
export function AnalysisProgress({
  progress,
  moveCount,
  onCancel,
}: {
  progress: Progress;
  moveCount: number;
  onCancel: () => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1_000);
    return () => clearInterval(timer);
  }, []);

  const fraction = progress.total > 0 ? Math.min(1, progress.completed / progress.total) : 0;
  const percent = Math.round(fraction * 100);
  const currentMove = moveCount > 0 ? Math.max(1, Math.min(moveCount, Math.round(fraction * moveCount))) : 0;
  const elapsed = now - progress.startedAt;
  const estimate =
    fraction >= ESTIMATE_MIN_FRACTION && elapsed >= ESTIMATE_MIN_ELAPSED_MS
      ? formatRemaining((elapsed * (1 - fraction)) / fraction)
      : "Estimating time left…";

  return (
    <View style={styles.container} accessibilityLiveRegion="polite">
      <Text variant="muted" style={styles.status}>
        Evaluating via Stockfish. Large games can take a while...
      </Text>
      <View
        style={styles.track}
        accessibilityRole="progressbar"
        accessibilityLabel={`Stockfish analysis progress ${percent}%`}
        accessibilityValue={{ min: 0, max: 100, now: percent }}
      >
        <View style={[styles.fill, { width: `${percent}%` }]} />
      </View>
      <View style={styles.row}>
        <Text style={styles.moves}>{moveCount > 0 ? `Move ${currentMove} / ${moveCount}` : "Starting…"}</Text>
        <Text variant="muted">{estimate}</Text>
      </View>
      <Button variant="voltMuted" label="Cancel" onPress={onCancel} fullWidth />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing[3] },
  status: { textAlign: "center" },
  track: { height: 16, borderRadius: radius.full, backgroundColor: colors.muted, overflow: "hidden" },
  fill: { height: "100%", backgroundColor: colors.primary, borderRadius: radius.full },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: spacing[2] },
  moves: { fontSize: fontSize.base, fontWeight: "600" },
});
