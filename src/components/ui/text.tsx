import { Text as RNText, type TextProps as RNTextProps, StyleSheet, type TextStyle } from "react-native";

import { colors, fontFamilyForWeight, fontSize } from "@/theme";

// Web: components/ui/text.tsx varyantlarına yakın.
// fontWeight, Outfit'in o ağırlıktaki ailesine çevrilir (özel fontlarda fontWeight güvenilir değil).
type TextVariant = "body" | "heading" | "title" | "muted" | "label" | "small" | "error";

type TextProps = RNTextProps & { variant?: TextVariant };

export function Text({ variant = "body", style, ...props }: TextProps) {
  const { fontWeight, fontFamily, ...rest } = StyleSheet.flatten<TextStyle>([styles.base, styles[variant], style]);
  return <RNText {...props} style={[rest, { fontFamily: fontFamily ?? fontFamilyForWeight(fontWeight) }]} />;
}

const styles = StyleSheet.create({
  base: { color: colors.foreground, fontSize: fontSize.sm },
  body: {},
  heading: { fontSize: fontSize["2xl"], fontWeight: "700", letterSpacing: -0.5 },
  title: { fontSize: fontSize.base, fontWeight: "500" },
  muted: { color: colors.mutedForeground },
  label: { fontWeight: "500" },
  small: { fontSize: fontSize.xs, color: colors.mutedForeground },
  error: { color: colors.destructive },
});
