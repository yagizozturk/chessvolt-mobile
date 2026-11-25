import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { Text } from "@/components/ui/text";
import { colors, fontSize, radius, spacing, withAlpha } from "@/theme";

// Web: components/empty-data-message → bg-muted/50 rounded-xl px-4 py-16, ortada ikon ve metin.
export function EmptyState({
  icon,
  title,
  message,
  action,
}: {
  icon?: ReactNode;
  title?: string;
  message: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.box}>
      {icon}
      {title ? <Text style={styles.title}>{title}</Text> : null}
      <Text variant="muted" style={styles.message}>
        {message}
      </Text>
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: withAlpha(colors.muted, 0.5),
    borderRadius: radius.xl,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[10],
    alignItems: "center",
    gap: spacing[3],
  },
  title: { fontSize: fontSize.lg, fontWeight: "700", textAlign: "center" },
  message: { textAlign: "center", fontSize: fontSize.base },
  action: { alignSelf: "stretch", marginTop: spacing[2] },
});
