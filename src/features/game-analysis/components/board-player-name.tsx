import { StyleSheet, View } from "react-native";

import { Text } from "@/components/ui/text";
import { colors, fontSize } from "@/theme";

// Web: features/game-analysis/components/board-player-name.tsx (renk noktası, ad, rating).
export function BoardPlayerName({
  name,
  elo,
  color,
}: {
  name: string | null;
  elo: string | null;
  color: "white" | "black";
}) {
  if (!name) return <View style={styles.placeholder} />;
  return (
    <View style={styles.row}>
      <View style={[styles.dot, { backgroundColor: color === "white" ? "#ffffff" : "#000000" }]} />
      <Text style={styles.name} numberOfLines={1}>
        {name}
      </Text>
      {elo ? <Text variant="muted">{elo}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 24 },
  placeholder: { height: 24 },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 1, borderColor: colors.mutedForeground },
  name: { fontSize: fontSize.base, fontWeight: "500", flexShrink: 1 },
});
