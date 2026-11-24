import PencilIcon from "lucide-react-native/icons/pencil";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { getErrorMessage } from "@/api/api-error";
import { updateUsername } from "@/api/endpoints/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { useProfileStore } from "@/features/profile/store/profile-store";
import { MAX_USERNAME_LENGTH } from "@/shared/constants/profile-limits";
import { colors, fontSize } from "@/theme";

// ================================================================================================
// Web: features/profile/components/profile-username-form.tsx. Kalemle düzenleme moduna geçilir.
// Kurallar sunucuda (trim, 1–50); 400 mesajları olduğu gibi gösterilir.
// ================================================================================================
export function ProfileUsernameForm({
  initialUsername,
  displayName,
}: {
  initialUsername: string | null;
  displayName: string;
}) {
  const patchProfile = useProfileStore((s) => s.patchProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(initialUsername ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  function startEditing() {
    setValue(initialUsername ?? "");
    setError(null);
    setIsEditing(true);
  }

  async function handleSave() {
    setError(null);
    setIsPending(true);
    try {
      const { username } = await updateUsername({ username: value });
      patchProfile({ username });
      setIsEditing(false);
    } catch (e) {
      setError(getErrorMessage(e, "Could not update username. Please try again."));
    } finally {
      setIsPending(false);
    }
  }

  if (!isEditing) {
    return (
      <View style={styles.row}>
        <Text style={styles.name} numberOfLines={2}>
          {displayName}
        </Text>
        <Button variant="voltIcon" accessibilityLabel="Edit username" onPress={startEditing}>
          <PencilIcon size={14} color={colors.secondaryForeground} />
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.form}>
      <Input
        value={value}
        onChangeText={setValue}
        placeholder="Choose a username"
        maxLength={MAX_USERNAME_LENGTH}
        autoFocus
        editable={!isPending}
        returnKeyType="done"
        onSubmitEditing={handleSave}
      />
      <View style={styles.actions}>
        <Button variant="volt" label="Save" loading={isPending} onPress={handleSave} />
        <Button variant="voltMuted" label="Cancel" disabled={isPending} onPress={() => setIsEditing(false)} />
      </View>
      {error ? (
        <Text variant="error" accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  name: { fontSize: fontSize["2xl"], fontWeight: "700", flexShrink: 1 },
  form: { gap: 8 },
  actions: { flexDirection: "row", gap: 8 },
});
