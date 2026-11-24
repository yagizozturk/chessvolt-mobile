import * as AppleAuthentication from "expo-apple-authentication";
import { useEffect, useState } from "react";
import { Platform, StyleSheet, View } from "react-native";

import { GoogleSignInButton } from "@/features/auth/components/google-sign-in-button";
import { LegalNotice } from "@/features/auth/components/legal-notice";
import {
  type SocialAuthResult,
  isAppleSignInAvailable,
  signInWithApple,
  signInWithGoogle,
} from "@/features/auth/services/social-auth";
import { radius } from "@/theme";

// ================================================================================================
// Google (iOS + Android) ve Apple (sadece iOS; Google sunulduğu için App Store kuralı 4.8 gereği).
// Başarılı girişte yönlendirmeyi root layout yapar. Vazgeçmede hata gösterilmez.
// ================================================================================================
type SocialSignInProps = {
  mode: "signin" | "signup";
  disabled?: boolean;
  onBusyChange?: (busy: boolean) => void;
  onError: (message: string | null) => void;
};

export function SocialSignIn({ mode, disabled = false, onBusyChange, onError }: SocialSignInProps) {
  const [busy, setBusy] = useState<"google" | "apple" | null>(null);
  const [appleAvailable, setAppleAvailable] = useState(false);

  useEffect(() => {
    if (Platform.OS !== "ios") return;
    void isAppleSignInAvailable().then(setAppleAvailable);
  }, []);

  async function run(provider: "google" | "apple", signIn: () => Promise<SocialAuthResult>) {
    onError(null);
    setBusy(provider);
    onBusyChange?.(true);
    const result = await signIn();
    setBusy(null);
    onBusyChange?.(false);
    if (!result.ok && !result.cancelled) onError(result.error);
  }

  const isDisabled = disabled || busy !== null;

  return (
    <View style={styles.container}>
      <GoogleSignInButton
        label={mode === "signup" ? "Sign up with Google" : "Sign in with Google"}
        onPress={() => void run("google", signInWithGoogle)}
        disabled={isDisabled}
        loading={busy === "google"}
      />
      {appleAvailable ? (
        <View pointerEvents={isDisabled ? "none" : "auto"} style={isDisabled && styles.disabled}>
          <AppleAuthentication.AppleAuthenticationButton
            buttonType={
              mode === "signup"
                ? AppleAuthentication.AppleAuthenticationButtonType.SIGN_UP
                : AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN
            }
            buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
            cornerRadius={radius.xl}
            style={styles.appleButton}
            onPress={() => void run("apple", signInWithApple)}
          />
        </View>
      ) : null}
      <LegalNotice />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  appleButton: { height: 44, alignSelf: "stretch" },
  disabled: { opacity: 0.5 },
});
