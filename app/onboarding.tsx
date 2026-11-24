import ArrowRightIcon from "lucide-react-native/icons/arrow-right";
import ZapIcon from "lucide-react-native/icons/zap";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import { signOut } from "@/features/auth/services/auth-actions";
import { OnboardingPlatformUsernameStep } from "@/features/onboarding/components/onboarding-platform-username-step";
import { finishOnboarding } from "@/features/onboarding/services/complete-onboarding";
import { colors, fontSize, webColors } from "@/theme";

// ================================================================================================
// Web: features/onboarding/components/onboarding-form.tsx. Tek adım: Chess.com ve Lichess adları.
// İkisi de boşsa buton "Skip" (rating 1500), biri doluysa "Finish" (rating o platformdan).
// Bitince root layout (tabs)'a geçer. Web tutorial puzzle'a gider; puzzle'lar v1.0 dışında.
// ================================================================================================
export default function OnboardingScreen() {
  const [chesscomUsername, setChesscomUsername] = useState("");
  const [lichessUsername, setLichessUsername] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit() {
    if (isPending) return;
    setError(null);
    setIsPending(true);
    const result = await finishOnboarding({ chesscomUsername, lichessUsername });
    if (!result.ok) {
      setError(result.error);
      setIsPending(false);
    }
  }

  function handleChesscomUsernameChange(value: string) {
    setError(null);
    setChesscomUsername(value);
  }

  function handleLichessUsernameChange(value: string) {
    setError(null);
    setLichessUsername(value);
  }

  const primaryButtonLabel = chesscomUsername.trim() || lichessUsername.trim() ? "Finish" : "Skip";

  return (
    <Screen scroll contentStyle={styles.content}>
      <View style={styles.brand}>
        <ZapIcon size={24} color={colors.primary} fill={colors.primary} />
        <Text style={styles.brandText}>ChessVolt</Text>
      </View>

      <View style={styles.body}>
        <OnboardingPlatformUsernameStep
          chesscomUsername={chesscomUsername}
          lichessUsername={lichessUsername}
          onChesscomUsernameChange={handleChesscomUsernameChange}
          onLichessUsernameChange={handleLichessUsernameChange}
          onSubmit={handleSubmit}
          disabled={isPending}
        />

        {error ? (
          <Text variant="error" accessibilityRole="alert" style={styles.error}>
            {error}
          </Text>
        ) : null}
      </View>

      <View style={styles.footer}>
        {/* Mobilde geri gidilecek sayfa yok; yanlış hesapla girildiyse buradan çıkılır. */}
        <Button variant="link" label="Log out" disabled={isPending} onPress={() => void signOut()} />
        <Button
          variant="volt"
          label={isPending ? "Saving..." : primaryButtonLabel}
          loading={isPending}
          iconEnd={isPending ? undefined : <ArrowRightIcon size={16} color={webColors.white} />}
          onPress={handleSubmit}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: 24 },
  brand: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  brandText: { fontSize: fontSize["2xl"], fontWeight: "700", letterSpacing: -1 },
  body: { flex: 1, justifyContent: "center", gap: 24, paddingVertical: 16 },
  error: { textAlign: "center" },
  footer: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});
