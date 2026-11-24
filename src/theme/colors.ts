// ================================================================================================
// OTOMATİK ÜRETİLDİ: scripts/convert-web-colors.mjs. Elle düzenleme; scripti tekrar çalıştır.
// Kaynak: chessvolt.com/app/globals.css (:root → lightColors, .dark → darkColors)
// ================================================================================================

export type ThemeColors = {
  brand: string;
  card: string;
  cardShadow: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  border: string;
  input: string;
  ring: string;
  chart1: string;
  chart2: string;
  chart3: string;
  chart4: string;
  chart5: string;
  sidebar: string;
  sidebarForeground: string;
  sidebarPrimary: string;
  sidebarPrimaryForeground: string;
  sidebarAccent: string;
  sidebarAccentForeground: string;
  sidebarBorder: string;
  sidebarRing: string;
  color1: string;
  color2: string;
  color3: string;
  color4: string;
  color5: string;
  background: string;
  foreground: string;
};

export const lightColors: ThemeColors = {
  brand: "#5734b3", // oklch(0.4465 0.1884 289.06)
  card: "#ffffff", // oklch(1 0 0)
  cardShadow: "#e4e4e7", // oklch(0.92 0.004 286.32)
  cardForeground: "#09090b", // oklch(0.141 0.005 285.823)
  popover: "#ffffff", // oklch(1 0 0)
  popoverForeground: "#09090b", // oklch(0.141 0.005 285.823)
  primary: "#fdc700", // oklch(0.852 0.199 91.936) (sRGB dışı, kırpıldı)
  primaryForeground: "#733e0a", // oklch(0.421 0.095 57.708)
  secondary: "#f4f4f5", // oklch(0.967 0.001 286.375)
  secondaryForeground: "#18181b", // oklch(0.21 0.006 285.885)
  muted: "#f4f4f5", // oklch(0.967 0.001 286.375)
  mutedForeground: "#71717b", // oklch(0.552 0.016 285.938)
  accent: "#f4f4f5", // oklch(0.967 0.001 286.375)
  accentForeground: "#18181b", // oklch(0.21 0.006 285.885)
  destructive: "#e7000b", // oklch(0.577 0.245 27.325) (sRGB dışı, kırpıldı)
  border: "#e4e4e7", // oklch(0.92 0.004 286.32)
  input: "#e4e4e7", // oklch(0.92 0.004 286.32)
  ring: "#9f9fa9", // oklch(0.705 0.015 286.067)
  chart1: "#d4d4d8", // oklch(0.871 0.006 286.286)
  chart2: "#71717b", // oklch(0.552 0.016 285.938)
  chart3: "#52525c", // oklch(0.442 0.017 285.786)
  chart4: "#3f3f46", // oklch(0.37 0.013 285.805)
  chart5: "#27272a", // oklch(0.274 0.006 286.033)
  sidebar: "#fafafa", // oklch(0.985 0 0)
  sidebarForeground: "#09090b", // oklch(0.141 0.005 285.823)
  sidebarPrimary: "#d08700", // oklch(0.681 0.162 75.834) (sRGB dışı, kırpıldı)
  sidebarPrimaryForeground: "#fefce8", // oklch(0.987 0.026 102.212)
  sidebarAccent: "#f4f4f5", // oklch(0.967 0.001 286.375)
  sidebarAccentForeground: "#18181b", // oklch(0.21 0.006 285.885)
  sidebarBorder: "#e4e4e7", // oklch(0.92 0.004 286.32)
  sidebarRing: "#9f9fa9", // oklch(0.705 0.015 286.067)
  color1: "#ff4242", // oklch(66.2% 0.225 25.9) (sRGB dışı, kırpıldı)
  color2: "#a142fe", // oklch(60.4% 0.26 302)
  color3: "#40a1ff", // oklch(69.6% 0.165 251)
  color4: "#43d0ff", // oklch(80.2% 0.134 225)
  color5: "#a0ff42", // oklch(90.7% 0.231 133)
  background: "#ffffff", // oklch(1 0 0)
  foreground: "#09090b", // oklch(0.141 0.005 285.823)
};

export const darkColors: ThemeColors = {
  brand: "#3e1dad", // #3e1dad
  card: "#18181b", // oklch(0.21 0.006 285.885)
  cardShadow: "#0e0e0f", // oklch(0.1642 0.0021 286.17)
  cardForeground: "#fafafa", // oklch(0.985 0 0)
  popover: "#18181b", // oklch(0.21 0.006 285.885)
  popoverForeground: "#fafafa", // oklch(0.985 0 0)
  primary: "#f0b100", // oklch(0.795 0.184 86.047) (sRGB dışı, kırpıldı)
  primaryForeground: "#733e0a", // oklch(0.421 0.095 57.708)
  secondary: "#27272a", // oklch(0.274 0.006 286.033)
  secondaryForeground: "#fafafa", // oklch(0.985 0 0)
  muted: "#27272a", // oklch(0.274 0.006 286.033)
  mutedForeground: "#9f9fa9", // oklch(0.705 0.015 286.067)
  accent: "#27272a", // oklch(0.274 0.006 286.033)
  accentForeground: "#fafafa", // oklch(0.985 0 0)
  destructive: "#ff6467", // oklch(0.704 0.191 22.216) (sRGB dışı, kırpıldı)
  border: "#ffffff1a", // oklch(1 0 0 / 10%)
  input: "#ffffff26", // oklch(1 0 0 / 15%)
  ring: "#71717b", // oklch(0.552 0.016 285.938)
  chart1: "#d4d4d8", // oklch(0.871 0.006 286.286)
  chart2: "#71717b", // oklch(0.552 0.016 285.938)
  chart3: "#52525c", // oklch(0.442 0.017 285.786)
  chart4: "#3f3f46", // oklch(0.37 0.013 285.805)
  chart5: "#27272a", // oklch(0.274 0.006 286.033)
  sidebar: "#18181b", // oklch(0.21 0.006 285.885)
  sidebarForeground: "#fafafa", // oklch(0.985 0 0)
  sidebarPrimary: "#f0b100", // oklch(0.795 0.184 86.047) (sRGB dışı, kırpıldı)
  sidebarPrimaryForeground: "#fefce8", // oklch(0.987 0.026 102.212)
  sidebarAccent: "#27272a", // oklch(0.274 0.006 286.033)
  sidebarAccentForeground: "#fafafa", // oklch(0.985 0 0)
  sidebarBorder: "#ffffff1a", // oklch(1 0 0 / 10%)
  sidebarRing: "#71717b", // oklch(0.552 0.016 285.938)
  color1: "#ff4242", // oklch(66.2% 0.225 25.9) (sRGB dışı, kırpıldı)
  color2: "#a142fe", // oklch(60.4% 0.26 302)
  color3: "#40a1ff", // oklch(69.6% 0.165 251)
  color4: "#43d0ff", // oklch(80.2% 0.134 225)
  color5: "#a0ff42", // oklch(90.7% 0.231 133)
  background: "#09090b", // oklch(0.141 0.005 285.823)
  foreground: "#fafafa", // oklch(0.985 0 0)
};
