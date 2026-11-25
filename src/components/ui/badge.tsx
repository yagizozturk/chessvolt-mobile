import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { Text } from "@/components/ui/text";
import { colors, fontSize, radius } from "@/theme";

// Web: components/ui/badge.tsx, variant="secondary" + "rounded-xl px-2 py-3" (kartlardaki bilgi rozetleri).
export function Badge({ icon, label }: { icon?: ReactNode; label: string }) {
  return (
    <View style={styles.badge}>
      {icon}
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    backgroundColor: colors.secondary,
    borderRadius: radius.xl,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  label: { fontSize: fontSize.xs, fontWeight: "500", color: colors.secondaryForeground },
});
