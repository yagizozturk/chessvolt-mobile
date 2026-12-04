import Constants from "expo-constants";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import ChevronRightIcon from "lucide-react-native/icons/chevron-right";
import ExternalLinkIcon from "lucide-react-native/icons/external-link";
import { Pressable, StyleSheet, View } from "react-native";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { SOURCE_CODE_URL } from "@/features/about/constants/source-code";
import { CONTACT_URL, PRIVACY_URL, TERMS_URL } from "@/features/auth/constants/auth-redirects";
import { colors, spacing } from "@/theme";

// ================================================================================================
// Profilin en altında: destek, yasal sayfalar (web'deki sayfalar uygulama içi tarayıcıda), açık kaynak
// lisansları, kaynak kodu (GPL) ve sürüm. App Store incelemesi destek bağlantısının uygulamada da bulunmasını bekler.
// ================================================================================================
type AboutRow = { label: string; onPress: () => void; external: boolean };

const ROWS: AboutRow[] = [
  { label: "Contact & support", onPress: () => void WebBrowser.openBrowserAsync(CONTACT_URL), external: true },
  { label: "Privacy Policy", onPress: () => void WebBrowser.openBrowserAsync(PRIVACY_URL), external: true },
  { label: "Terms of Service", onPress: () => void WebBrowser.openBrowserAsync(TERMS_URL), external: true },
  { label: "Source code", onPress: () => void WebBrowser.openBrowserAsync(SOURCE_CODE_URL), external: true },
  { label: "Open-source licenses", onPress: () => router.push("/licenses"), external: false },
];

export function AboutCard() {
  const version = Constants.expoConfig?.version;

  return (
    <Card>
      <CardHeader title="About" />
      <CardContent style={styles.rows}>
        {ROWS.map((row, index) => (
          <Pressable
            key={row.label}
            accessibilityRole={row.external ? "link" : "button"}
            onPress={row.onPress}
            style={({ pressed }) => [styles.row, index > 0 && styles.rowBorder, pressed && styles.pressed]}
          >
            <Text style={styles.label}>{row.label}</Text>
            {row.external ? (
              <ExternalLinkIcon size={16} color={colors.mutedForeground} />
            ) : (
              <ChevronRightIcon size={18} color={colors.mutedForeground} />
            )}
          </Pressable>
        ))}
        {version ? (
          <View style={styles.version}>
            <Text variant="small">ChessVolt {version}</Text>
          </View>
        ) : null}
      </CardContent>
    </Card>
  );
}

const styles = StyleSheet.create({
  rows: { gap: 0 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 44,
    paddingVertical: spacing[2],
  },
  rowBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  label: { fontSize: 15 },
  pressed: { opacity: 0.6 },
  version: { paddingTop: spacing[3] },
});
