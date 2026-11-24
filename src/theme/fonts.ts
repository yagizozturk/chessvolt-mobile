import { Outfit_400Regular } from "@expo-google-fonts/outfit/400Regular";
import { Outfit_500Medium } from "@expo-google-fonts/outfit/500Medium";
import { Outfit_600SemiBold } from "@expo-google-fonts/outfit/600SemiBold";
import { Outfit_700Bold } from "@expo-google-fonts/outfit/700Bold";

import { fontFamily } from "@/theme/tokens";

// Root layout'ta useFonts ile yüklenir. Ağırlık başına import: paketin index'i 9 ağırlığın hepsini bundle'a ekler.
export const appFonts = {
  [fontFamily.regular]: Outfit_400Regular,
  [fontFamily.medium]: Outfit_500Medium,
  [fontFamily.semibold]: Outfit_600SemiBold,
  [fontFamily.bold]: Outfit_700Bold,
};
