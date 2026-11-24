import { StyleSheet, View } from "react-native";

import { Text } from "@/components/ui/text";
import { colors, fontSize, radius, webColors, withAlpha } from "@/theme";

// Web formlarındaki hata ve başarı kutuları:
// hata → bg-destructive/10 text-destructive rounded-md px-4 py-3 text-sm
// başarı → bg-green-500/10 text-green-400
export function Message({ tone, children }: { tone: "error" | "success"; children: string }) {
  const isError = tone === "error";
  return (
    <View
      accessibilityRole={isError ? "alert" : undefined}
      accessibilityLiveRegion="polite"
      style={[
        styles.box,
        { backgroundColor: isError ? withAlpha(colors.destructive, 0.1) : webColors.successBackground },
      ]}
    >
      <Text style={[styles.text, { color: isError ? colors.destructive : webColors.successText }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: radius.md, paddingHorizontal: 16, paddingVertical: 12 },
  text: { fontSize: fontSize.sm },
});
