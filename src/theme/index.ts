import { type ThemeColors, darkColors, lightColors } from "@/theme/colors";

export { fontFamily, fontFamilyForWeight, fontSize, radius, spacing, webColors } from "@/theme/tokens";
export type { ThemeColors } from "@/theme/colors";

// ================================================================================================
// Web koyu temaya kilitli (app/layout.tsx → forcedTheme="dark"); mobil de öyle (app.json
// userInterfaceStyle: "dark"). lightColors hazır duruyor. Açık tema açılırsa stiller
// StyleSheet sabitlerinden bir hook'a (useColorScheme) taşınmalı.
// ================================================================================================
export const COLOR_SCHEME: "light" | "dark" = "dark";

export const colors: ThemeColors = COLOR_SCHEME === "dark" ? darkColors : lightColors;

/** Bir rengin alfa değerini değiştirir: withAlpha("#ff6467", 0.1) → "#ff64671a" (bg-destructive/10). */
export function withAlpha(hex: string, alpha: number): string {
  const base = hex.length === 9 ? hex.slice(0, 7) : hex;
  return `${base}${Math.round(alpha * 255)
    .toString(16)
    .padStart(2, "0")}`;
}
