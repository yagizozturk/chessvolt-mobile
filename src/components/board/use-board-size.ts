import { useWindowDimensions } from "react-native";

import { spacing } from "@/theme";

/** Ekran içeriğinin en geniş hali (Screen bileşeniyle aynı). */
const MAX_CONTENT_WIDTH = 520;

/**
 * Tahta kenar uzunluğu: ekran genişliği eksi yatay boşluk, 8'in katı (kareler tam piksel). Küçük iPhone'larda
 * (320 pt) da sığar; maxHeight verilirse yüksekliği kısa ekranlarda tahtayı küçültür.
 */
export function useBoardSize({
  horizontalPadding = spacing[4],
  maxHeight,
}: { horizontalPadding?: number; maxHeight?: number } = {}) {
  const { width } = useWindowDimensions();
  const available = Math.min(width, MAX_CONTENT_WIDTH) - horizontalPadding * 2;
  const limited = maxHeight ? Math.min(available, maxHeight) : available;
  return Math.max(8, Math.floor(limited / 8) * 8);
}
