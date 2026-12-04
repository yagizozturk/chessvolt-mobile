import type { EmailOtpType } from "@supabase/supabase-js";
import { type Href, router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { Button } from "@/components/ui/button";
import { Message } from "@/components/ui/message";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import { exchangeAuthCode, verifyEmailOtp } from "@/features/auth/services/auth-actions";
import type { AppRouteState } from "@/features/auth/utilities/get-app-route-state";
import { useAppRouteState } from "@/features/auth/utilities/use-app-route-state";
import { colors } from "@/theme";

// ================================================================================================
// chessvolt://auth/callback: e-posta onayı, şifre sıfırlama ve OAuth dönüşleri.
// Web'deki app/(auth)/auth/callback/route.ts karşılığı. Kod oturuma çevrilir; sonra "/" açılır ve
// root layout'taki guard'lar doğru ekranı seçer (sıfırlama linki → reset-password).
// ================================================================================================
type CallbackParams = {
  code?: string;
  sb_flow_id?: string;
  token_hash?: string;
  type?: string;
  error?: string;
  error_description?: string;
};

// "/" (tabs)/index'e çözülür; oturum yokken o ekran guard'ın arkasında olduğu için oraya gitmek sessizce
// yok sayılır. Hata ekranından o anda açık olan gruba gidilir.
const OPEN_ROUTE: Record<AppRouteState, Href> = {
  "signed-out": "/login",
  "password-recovery": "/reset-password",
  onboarding: "/onboarding",
  loading: "/loading",
  app: "/",
};

export default function AuthCallbackScreen() {
  const params = useLocalSearchParams<CallbackParams>();
  const routeState = useAppRouteState();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      if (params.error || params.error_description) {
        setError(params.error_description ?? params.error ?? "Sign-in failed.");
        return;
      }

      const result = params.code
        ? await exchangeAuthCode(params.code, params.sb_flow_id)
        : params.token_hash && params.type
          ? await verifyEmailOtp(params.token_hash, params.type as EmailOtpType)
          : { ok: false as const, error: "This link is invalid or has expired." };

      if (cancelled) return;
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.replace("/");
    })();

    return () => {
      cancelled = true;
    };
  }, [params.code, params.sb_flow_id, params.token_hash, params.type, params.error, params.error_description]);

  if (error) {
    return (
      <Screen contentStyle={styles.content}>
        <Text variant="heading">Link invalid or expired</Text>
        <Message tone="error">{error}</Message>
        <Button variant="volt" label="Back to login" onPress={() => router.replace(OPEN_ROUTE[routeState])} fullWidth />
      </Screen>
    );
  }

  return (
    <View style={styles.loading}>
      <ActivityIndicator color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: "center", gap: 16 },
  loading: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background },
});
