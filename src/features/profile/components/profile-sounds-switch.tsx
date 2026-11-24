import { StyleSheet, View } from "react-native";

import { Switch } from "@/components/ui/switch";
import { Text } from "@/components/ui/text";
import { useBoardSoundsStore } from "@/features/profile/store/board-sounds-store";

// Web: features/profile/components/profile-sounds-switch.tsx
export function ProfileSoundsSwitch() {
  const enabled = useBoardSoundsStore((s) => s.enabled);
  const setEnabled = useBoardSoundsStore((s) => s.setEnabled);

  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <Text variant="label">Sound effects</Text>
        <Text variant="muted">Play move sounds and feedback in the app.</Text>
      </View>
      <Switch
        value={enabled}
        onValueChange={setEnabled}
        accessibilityLabel={enabled ? "Mute sounds" : "Unmute sounds"}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 16 },
  text: { flex: 1, gap: 4 },
});
