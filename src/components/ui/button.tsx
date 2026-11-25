import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, type PressableProps, StyleSheet, View, type ViewStyle } from "react-native";

import { Text } from "@/components/ui/text";
import { colors, fontSize, radius, webColors, withAlpha } from "@/theme";

// ================================================================================================
// Web: components/ui/button.tsx. volt / voltMuted: büyük harf, kalın, altta 5px "basılabilir" gölge;
// basınca gölge kaybolur ve buton 2px iner. Diğer varyantlar shadcn karşılıkları.
// ================================================================================================
type ButtonVariant = "volt" | "voltGreen" | "voltMuted" | "voltIcon" | "destructive" | "outline" | "ghost" | "link";

type ButtonProps = Omit<PressableProps, "children" | "style"> & {
  variant?: ButtonVariant;
  label?: string;
  loading?: boolean;
  /** Etiketin solundaki ikon (lucide). */
  icon?: ReactNode;
  /** Etiketin sağındaki ikon. */
  iconEnd?: ReactNode;
  /** Sadece ikon (voltIcon / ghost). */
  children?: ReactNode;
  style?: ViewStyle;
  fullWidth?: boolean;
};

type VariantStyle = { face: ViewStyle; textColor: string; shadow?: string; depth: number; uppercase?: boolean };

const VARIANTS: Record<ButtonVariant, VariantStyle> = {
  volt: {
    face: { backgroundColor: colors.primary },
    textColor: webColors.white,
    shadow: webColors.voltShadow,
    depth: 5,
    uppercase: true,
  },
  voltGreen: {
    face: { backgroundColor: webColors.voltGreen },
    textColor: webColors.white,
    shadow: webColors.voltGreenShadow,
    depth: 5,
    uppercase: true,
  },
  voltMuted: {
    face: { backgroundColor: webColors.voltMuted },
    textColor: webColors.white,
    shadow: webColors.voltMutedShadow,
    depth: 5,
    uppercase: true,
  },
  voltIcon: {
    face: { backgroundColor: colors.secondary },
    textColor: colors.secondaryForeground,
    shadow: colors.cardShadow,
    depth: 3,
  },
  destructive: {
    face: { backgroundColor: withAlpha(colors.destructive, 0.2) },
    textColor: colors.destructive,
    depth: 0,
  },
  outline: {
    face: { borderWidth: 1, borderColor: colors.border, backgroundColor: "transparent" },
    textColor: colors.foreground,
    depth: 0,
  },
  ghost: { face: { backgroundColor: "transparent" }, textColor: colors.foreground, depth: 0 },
  link: {
    face: { backgroundColor: "transparent", paddingHorizontal: 0, minHeight: 0 },
    textColor: colors.primary,
    depth: 0,
  },
};

export function Button({
  variant = "volt",
  label,
  loading = false,
  disabled,
  icon,
  iconEnd,
  children,
  style,
  fullWidth = false,
  ...props
}: ButtonProps) {
  const v = VARIANTS[variant];
  const isDisabled = disabled || loading;
  const isVolt = variant === "volt" || variant === "voltGreen" || variant === "voltMuted" || variant === "voltIcon";
  const borderRadius = isVolt ? radius.xl : radius["4xl"];
  const iconOnly = !label && children !== undefined;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      hitSlop={iconOnly ? 8 : undefined}
      style={[{ marginBottom: v.depth, opacity: isDisabled ? 0.5 : 1 }, fullWidth && styles.fullWidth, style]}
      {...props}
    >
      {({ pressed }) => (
        <View>
          {v.shadow && !pressed ? (
            <View
              style={[
                StyleSheet.absoluteFill,
                { top: v.depth, bottom: -v.depth, backgroundColor: v.shadow, borderRadius },
              ]}
            />
          ) : null}
          <View
            style={[
              styles.face,
              iconOnly && styles.iconFace,
              v.face,
              { borderRadius },
              pressed && v.shadow ? styles.pressedVolt : null,
              pressed && !v.shadow ? styles.pressedFlat : null,
            ]}
          >
            {loading ? <ActivityIndicator size="small" color={v.textColor} /> : icon}
            {label ? (
              <Text
                style={[
                  styles.label,
                  { color: v.textColor },
                  v.uppercase && styles.uppercase,
                  variant === "link" && styles.linkLabel,
                ]}
              >
                {label}
              </Text>
            ) : null}
            {children}
            {iconEnd}
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fullWidth: { alignSelf: "stretch" },
  face: {
    minHeight: 44,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  iconFace: { minHeight: 32, width: 32, paddingHorizontal: 0 },
  pressedVolt: { transform: [{ translateY: 2 }] },
  pressedFlat: { opacity: 0.7 },
  label: { fontSize: fontSize.sm, fontWeight: "500" },
  uppercase: { textTransform: "uppercase", letterSpacing: 1.4, fontWeight: "700" },
  linkLabel: { textDecorationLine: "underline" },
});
