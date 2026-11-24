import { useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { Button } from "@/components/ui/button";
import { Message } from "@/components/ui/message";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import { signOut } from "@/features/auth/services/auth-actions";
import { loadProfile } from "@/features/profile/services/profile-service";
import { useProfileStore } from "@/features/profile/store/profile-store";
import { colors } from "@/theme";

// Oturum okunurken ve profil yüklenirken. Profil okunamazsa: tekrar dene / çıkış.
export default function LoadingScreen() {
  const status = useProfileStore((s) => s.status);
  const error = useProfileStore((s) => s.error);
  const [signingOut, setSigningOut] = useState(false);

  if (status !== "error") {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  async function handleSignOut() {
    setSigningOut(true);
    const result = await signOut();
    if (!result.ok) setSigningOut(false);
  }

  return (
    <Screen contentStyle={styles.content}>
      <Text variant="heading">We couldn&apos;t load your profile</Text>
      {error ? <Message tone="error">{error}</Message> : null}
      <Button variant="volt" label="Try again" onPress={() => void loadProfile()} fullWidth />
      <Button variant="voltMuted" label="Log out" loading={signingOut} onPress={handleSignOut} fullWidth />
    </Screen>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background },
  content: { justifyContent: "center", gap: 16 },
});
