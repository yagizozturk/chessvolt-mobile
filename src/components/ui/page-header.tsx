import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

import { Text } from "@/components/ui/text";
import { colors, fontSize, radius, spacing } from "@/theme";

// Web: components/page-header/page-header.tsx → rounded-xl p-6, bg-[linear-gradient(to_right,#4A00E0,#8E2DE2)].
export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <View style={styles.header}>
      <Svg style={StyleSheet.absoluteFill} preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="pageHeader" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#4A00E0" />
            <Stop offset="1" stopColor="#8E2DE2" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#pageHeader)" />
      </Svg>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { borderRadius: radius.xl, padding: spacing[6], gap: spacing[2], overflow: "hidden" },
  title: { fontSize: fontSize.xl, fontWeight: "700", color: colors.foreground },
  description: { fontSize: fontSize.sm, color: colors.mutedForeground },
});
