import * as WebBrowser from "expo-web-browser";
import { StyleSheet } from "react-native";

import { Text } from "@/components/ui/text";
import { PRIVACY_URL, TERMS_URL } from "@/features/auth/constants/auth-redirects";

// ================================================================================================
// Google / Apple butonlarının altında. Sosyal girişte onay kutusu yok; bu not yeterli.
// Terms ve Privacy, web'deki /terms ve /privacy sayfalarını uygulama içi tarayıcıda açar.
// ================================================================================================
function openPage(url: string) {
  void WebBrowser.openBrowserAsync(url);
}

export function LegalNotice() {
  return (
    <Text variant="small" style={styles.text}>
      By continuing, you agree to our{" "}
      <Text variant="small" style={styles.link} accessibilityRole="link" onPress={() => openPage(TERMS_URL)}>
        Terms
      </Text>{" "}
      and{" "}
      <Text variant="small" style={styles.link} accessibilityRole="link" onPress={() => openPage(PRIVACY_URL)}>
        Privacy Policy
      </Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  text: { textAlign: "center", lineHeight: 18 },
  link: { textDecorationLine: "underline" },
});
