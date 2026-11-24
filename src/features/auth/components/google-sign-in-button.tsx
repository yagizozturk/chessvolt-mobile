import { useState } from "react";
import { ActivityIndicator, type LayoutChangeEvent, Pressable, StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";

import { Text } from "@/components/ui/text";
import { colors, fontSize, radius } from "@/theme";

// ================================================================================================
// Web: components/ui/google-sign-in-button.tsx (RainbowButton, dark): beyaz zemin, 2px gökkuşağı
// kenarlık (--color-1 → --color-5 → --color-3 → --color-4 → --color-2), rounded-xl. Web'deki
// alttaki bulanık parlama ve animasyon mobilde yok.
// ================================================================================================
const BORDER = 2;
const RADIUS = radius.xl;

function GoogleLogo() {
  return (
    <Svg width={16} height={16} viewBox="0 0 48 48">
      <Path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <Path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <Path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <Path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </Svg>
  );
}

type GoogleSignInButtonProps = {
  label?: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
};

export function GoogleSignInButton({
  label = "Sign in with Google",
  onPress,
  disabled = false,
  loading = false,
}: GoogleSignInButtonProps) {
  const [size, setSize] = useState({ width: 0, height: 0 });

  function handleLayout(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout;
    setSize({ width, height });
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      onLayout={handleLayout}
      style={({ pressed }) => [styles.button, (disabled || loading) && styles.disabled, pressed && styles.pressed]}
    >
      {size.width > 0 ? (
        <Svg style={StyleSheet.absoluteFill} width={size.width} height={size.height}>
          <Defs>
            <LinearGradient id="rainbow" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={colors.color1} />
              <Stop offset="0.25" stopColor={colors.color5} />
              <Stop offset="0.5" stopColor={colors.color3} />
              <Stop offset="0.75" stopColor={colors.color4} />
              <Stop offset="1" stopColor={colors.color2} />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={size.width} height={size.height} rx={RADIUS} fill="url(#rainbow)" />
        </Svg>
      ) : null}
      <View style={styles.face}>
        {loading ? <ActivityIndicator size="small" color={colors.primaryForeground} /> : <GoogleLogo />}
        <Text style={styles.label}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { alignSelf: "stretch", minHeight: 44, borderRadius: RADIUS, padding: BORDER },
  face: {
    flex: 1,
    minHeight: 44 - BORDER * 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: RADIUS - BORDER,
    backgroundColor: "#ffffff",
  },
  label: { color: colors.primaryForeground, fontSize: fontSize.sm, fontWeight: "500" },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.85 },
});
