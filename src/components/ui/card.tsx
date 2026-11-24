import type { ReactNode } from "react";
import { StyleSheet, View, type ViewProps } from "react-native";

import { Text } from "@/components/ui/text";
import { colors, radius, spacing } from "@/theme";

// Web: components/ui/card.tsx → rounded-4xl bg-card py-6, ring-1 ring-foreground/5, gap-6.
export function Card({ style, ...props }: ViewProps) {
  return <View style={[styles.card, style]} {...props} />;
}

export function CardHeader({
  title,
  description,
  action,
}: {
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <View style={styles.header}>
      <View style={styles.headerText}>
        {typeof title === "string" ? <Text variant="title">{title}</Text> : title}
        {typeof description === "string" ? <Text variant="muted">{description}</Text> : description}
      </View>
      {action}
    </View>
  );
}

export function CardContent({ style, ...props }: ViewProps) {
  return <View style={[styles.content, style]} {...props} />;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius["4xl"],
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingVertical: spacing[6],
    gap: spacing[6],
    overflow: "hidden",
  },
  header: { flexDirection: "row", alignItems: "flex-start", gap: spacing[4], paddingHorizontal: spacing[6] },
  headerText: { flex: 1, gap: 6 },
  content: { paddingHorizontal: spacing[6] },
});
