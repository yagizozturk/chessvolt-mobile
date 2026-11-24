import { Text as RNText, type TextProps as RNTextProps, StyleSheet } from "react-native";

import { colors, fontFamily, fontSize } from "@/theme";

// Web: components/ui/text.tsx varyantlarına yakın.
type TextVariant = "body" | "heading" | "title" | "muted" | "label" | "small" | "error";

type TextProps = RNTextProps & { variant?: TextVariant };

export function Text({ variant = "body", style, ...props }: TextProps) {
  return <RNText {...props} style={[styles.base, styles[variant], style]} />;
}

const styles = StyleSheet.create({
  base: { color: colors.foreground, fontFamily: fontFamily.sans, fontSize: fontSize.sm },
  body: {},
  heading: { fontSize: fontSize["2xl"], fontWeight: "700", letterSpacing: -0.5 },
  title: { fontSize: fontSize.base, fontWeight: "500" },
  muted: { color: colors.mutedForeground },
  label: { fontWeight: "500" },
  small: { fontSize: fontSize.xs, color: colors.mutedForeground },
  error: { color: colors.destructive },
});
