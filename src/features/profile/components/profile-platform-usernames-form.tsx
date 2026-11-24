import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { getErrorMessage } from "@/api/api-error";
import { updatePlatformUsernames } from "@/api/endpoints/profile";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { useProfileStore } from "@/features/profile/store/profile-store";
import { MAX_PLATFORM_USERNAME_LENGTH } from "@/shared/constants/profile-limits";

// ================================================================================================
// Web: features/profile/components/profile-platform-usernames-form.tsx. İki alan birlikte gönderilir
// (sunucu iki kolonu birlikte yazar); boş alan bağlantıyı kaldırır. Burada kullanıcı adları
// Chess.com / Lichess'te doğrulanmaz (onboarding doğrular).
// ================================================================================================
export function ProfilePlatformUsernamesForm({
  initialChesscomUsername,
  initialLichessUsername,
}: {
  initialChesscomUsername: string | null;
  initialLichessUsername: string | null;
}) {
  const patchProfile = useProfileStore((s) => s.patchProfile);
  const [chesscomUsername, setChesscomUsername] = useState(initialChesscomUsername ?? "");
  const [lichessUsername, setLichessUsername] = useState(initialLichessUsername ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isPending, setIsPending] = useState(false);

  async function handleSave() {
    setError(null);
    setSaved(false);
    setIsPending(true);
    try {
      const result = await updatePlatformUsernames({ chesscomUsername, lichessUsername });
      patchProfile(result);
      setChesscomUsername(result.chesscomUsername ?? "");
      setLichessUsername(result.lichessUsername ?? "");
      setSaved(true);
    } catch (e) {
      setError(getErrorMessage(e, "Could not update linked accounts. Please try again."));
    } finally {
      setIsPending(false);
    }
  }

  function edit(setter: (value: string) => void) {
    return (value: string) => {
      setSaved(false);
      setter(value);
    };
  }

  const inputProps = {
    autoCapitalize: "none",
    autoCorrect: false,
    autoComplete: "off",
    spellCheck: false,
    maxLength: MAX_PLATFORM_USERNAME_LENGTH,
    editable: !isPending,
  } as const;

  return (
    <View style={styles.form}>
      <Field label="Chess.com username">
        <Input
          {...inputProps}
          placeholder="Chess.com username"
          value={chesscomUsername}
          onChangeText={edit(setChesscomUsername)}
        />
      </Field>
      <Field label="Lichess username">
        <Input
          {...inputProps}
          placeholder="Lichess username"
          value={lichessUsername}
          onChangeText={edit(setLichessUsername)}
          returnKeyType="done"
          onSubmitEditing={handleSave}
        />
      </Field>

      {error ? (
        <Text variant="error" accessibilityRole="alert">
          {error}
        </Text>
      ) : null}

      <View style={styles.footer}>
        {saved && !error ? <Text variant="muted">Saved.</Text> : null}
        <Button
          variant="volt"
          label={isPending ? "Saving..." : "Save accounts"}
          loading={isPending}
          onPress={handleSave}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 16 },
  footer: { flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: 12 },
});
