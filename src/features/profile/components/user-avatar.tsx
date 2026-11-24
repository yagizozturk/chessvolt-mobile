import { useState } from "react";
import { Image, StyleSheet, View } from "react-native";

import { Text } from "@/components/ui/text";
import { getInitialsFromDisplayName } from "@/shared/utils/user-avatar";
import { colors, fontSize } from "@/theme";

// Web: features/profile/components/user-avatar.tsx. Avatar yoksa ya da yüklenemezse baş harfler.
export function UserAvatar({
  avatarUrl,
  displayName,
  size = 56,
}: {
  avatarUrl: string | null;
  displayName: string;
  size?: number;
}) {
  const [failed, setFailed] = useState(false);
  const shape = { width: size, height: size, borderRadius: size / 2 };

  if (avatarUrl && !failed) {
    return (
      <Image
        source={{ uri: avatarUrl }}
        style={[styles.image, shape]}
        accessibilityLabel={displayName}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <View style={[styles.fallback, shape]} accessibilityLabel={displayName}>
      <Text style={styles.initials}>{getInitialsFromDisplayName(displayName)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: { backgroundColor: colors.muted },
  fallback: { backgroundColor: colors.muted, alignItems: "center", justifyContent: "center" },
  initials: { fontSize: fontSize.base, fontWeight: "600" },
});
