import { useCallback, useEffect, useRef, useState } from "react";
import { Animated, StyleSheet } from "react-native";

import { Text } from "@/components/ui/text";
import { colors, fontSize, radius, spacing } from "@/theme";

const VISIBLE_MS = 3_000;

/** Web'deki sonner toast'ının basit karşılığı: ekranın altında birkaç saniye görünen tek satır. */
export function useToast() {
  const [message, setMessage] = useState<{ text: string; tone: "info" | "error"; key: number } | null>(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback(
    (text: string, tone: "info" | "error" = "info") => {
      if (timer.current) clearTimeout(timer.current);
      setMessage({ text, tone, key: Date.now() });
      Animated.timing(opacity, { toValue: 1, duration: 150, useNativeDriver: true }).start();
      timer.current = setTimeout(() => {
        Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => setMessage(null));
      }, VISIBLE_MS);
    },
    [opacity],
  );

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const element = message ? (
    <Animated.View
      key={message.key}
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      style={[styles.toast, message.tone === "error" && styles.error, { opacity }]}
    >
      <Text style={styles.text}>{message.text}</Text>
    </Animated.View>
  ) : null;

  return { show, element };
}

const styles = StyleSheet.create({
  toast: {
    position: "absolute",
    left: spacing[4],
    right: spacing[4],
    bottom: spacing[8],
    backgroundColor: colors.popover,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  error: { borderColor: colors.destructive },
  text: { fontSize: fontSize.base, fontWeight: "700", textAlign: "center" },
});
