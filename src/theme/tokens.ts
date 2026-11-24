// ================================================================================================
// globals.css dışındaki web stil değerleri: Tailwind radius ölçeği (--radius: 0.625rem = 10px),
// components/ui/button.tsx içindeki volt buton renkleri ve auth formlarındaki sabit renkler.
// Tailwind renkleri v4 paletinin hex karşılıklarıdır.
// ================================================================================================

export const radius = {
  sm: 6,
  md: 8,
  lg: 10,
  xl: 14,
  "2xl": 18,
  "3xl": 22,
  "4xl": 26,
  full: 9999,
} as const;

export const spacing = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
} as const;

export const fontSize = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  "2xl": 24,
  "3xl": 30,
} as const;

// Web: Outfit (next/font/google). Mobilde şimdilik sistem fontu; Outfit eklenirse burası değişir.
export const fontFamily = {
  sans: undefined as string | undefined,
} as const;

export const webColors = {
  /** volt varyantının alt gölgesi: shadow-[0_5px_0_#bc8a00] */
  voltShadow: "#bc8a00",
  /** voltGreen: bg-green-500, shadow-[0_5px_0_#008000] */
  voltGreen: "#00c950",
  voltGreenShadow: "#008000",
  /** voltMuted: bg-gray-500, shadow-[0_5px_0_#4b5563] */
  voltMuted: "#6a7282",
  voltMutedShadow: "#4b5563",
  white: "#ffffff",
  /** login-form / forgot-password-form başlık şeridi */
  authHeaderLogin: "#5227D4",
  /** signup-form başlık şeridi */
  authHeaderSignup: "#4E22CE",
  /** başarı mesajları: text-green-400 (dark), bg-green-500/10 */
  successText: "#05df72",
  successBackground: "#00c9501a",
} as const;
