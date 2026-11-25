import { Image, StyleSheet, View } from "react-native";

import { Text } from "@/components/ui/text";
import { colors, fontSize, radius, spacing } from "@/theme";

// ================================================================================================
// Web: components/volt-coach/volt-coach.tsx. Aynı başlık, robot ve konuşma balonu; v1.0'da sadece yazılı
// (TTS ve sessize alma düğmesi yok).
// ================================================================================================
export function VoltCoach({ title, message }: { title: string; message: string }) {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Volt Coach</Text>
      <View style={styles.row}>
        <Image
          source={require("../../../assets/images/avatar/volt-robot.png")}
          style={styles.avatar}
          accessibilityLabel="Volt Coach"
        />
        <View style={styles.bubble} accessibilityLiveRegion="polite">
          <View style={styles.tail} />
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          <Text variant="muted" style={styles.message}>
            {message}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing[3] },
  heading: { fontSize: fontSize.lg, fontWeight: "600" },
  row: { flexDirection: "row", alignItems: "center", gap: spacing[3] },
  avatar: { width: 80, height: 80 },
  bubble: {
    flex: 1,
    minWidth: 0,
    gap: 4,
    backgroundColor: colors.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.xl,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  tail: {
    position: "absolute",
    left: -6,
    top: "50%",
    width: 12,
    height: 12,
    marginTop: -6,
    backgroundColor: colors.card,
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    transform: [{ rotate: "45deg" }],
  },
  title: { fontSize: fontSize.lg, fontWeight: "600" },
  message: { fontSize: fontSize.sm, lineHeight: 20 },
});
