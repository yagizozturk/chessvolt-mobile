import type { ErrorBoundaryProps } from "expo-router";
import { router } from "expo-router";
import { Image, StyleSheet, View } from "react-native";

import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import { colors, fontSize, spacing } from "@/theme";

// ================================================================================================
// Web: app/global-error.tsx. Bir ekran render sırasında hata fırlatınca beyaz ekran yerine bu görünür.
// Expo Router, route dosyasından export edilen ErrorBoundary'yi o route'un etrafına koyar.
// "Try again" ekranı yeniden render eder; geri gidilebiliyorsa "Go back" de görünür.
// ================================================================================================
export function AppErrorScreen({ error, retry }: ErrorBoundaryProps) {
  const canGoBack = router.canGoBack();

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.header}>
        <Text variant="heading" style={styles.title}>
          Oops! Something went wrong
        </Text>
        <Text style={styles.message}>Volt Coach is on it. Try again, and if it keeps happening, restart the app.</Text>
      </View>
      <Image
        source={require("../../../assets/images/error/volt-global-error.png")}
        style={styles.image}
        resizeMode="contain"
        accessibilityIgnoresInvertColors
      />
      {__DEV__ ? (
        <Text variant="small" selectable>
          {error.message}
        </Text>
      ) : null}
      <View style={styles.actions}>
        <Button variant="volt" label="Try again" onPress={() => void retry()} fullWidth />
        {canGoBack ? <Button variant="voltMuted" label="Go back" onPress={() => router.back()} fullWidth /> : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: "center", gap: spacing[6] },
  header: { gap: spacing[3] },
  title: { textAlign: "center" },
  message: { textAlign: "center", fontSize: fontSize.base, color: colors.primary },
  image: { width: "100%", height: undefined, aspectRatio: 480 / 314 },
  actions: { gap: spacing[3] },
});
