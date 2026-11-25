import StarIcon from "lucide-react-native/icons/star";
import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";

import { ApiError } from "@/api/api-error";
import { toggleFavorite } from "@/api/endpoints/favorites";
import { colors, radius } from "@/theme";

// ================================================================================================
// Web: features/user-favorites/components/favorite-button.tsx. POST /http/favorites/toggle; sonuç toast ile
// bildirilir ("Added to Volt Tracker" / "Removed from Volt Tracker"). Hata metinleri web'deki gibi.
// ================================================================================================

const ERROR_MESSAGES: Record<number, string> = {
  400: "This item could not be added to Volt Tracker.",
  404: "This item is no longer available.",
};

export function FavoriteButton({
  gameAnalysisMistakeId,
  isFavorited,
  onFavoritedChange,
  onMessage,
}: {
  gameAnalysisMistakeId: string;
  isFavorited: boolean;
  onFavoritedChange: (favorited: boolean) => void;
  onMessage: (message: string, tone: "info" | "error") => void;
}) {
  const [pending, setPending] = useState(false);

  async function handlePress() {
    if (pending) return;
    setPending(true);
    try {
      const { favorited } = await toggleFavorite({ gameAnalysisMistakeId });
      onFavoritedChange(favorited);
      onMessage(favorited ? "Added to Volt Tracker" : "Removed from Volt Tracker", "info");
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 0;
      onMessage(ERROR_MESSAGES[status] ?? "Could not update Volt Tracker. Please try again.", "error");
    } finally {
      setPending(false);
    }
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isFavorited ? "Remove from Volt Tracker" : "Add to Volt Tracker"}
      accessibilityState={{ selected: isFavorited, busy: pending }}
      hitSlop={8}
      disabled={pending}
      onPress={() => void handlePress()}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <View style={styles.face}>
        {pending ? (
          <ActivityIndicator size="small" color={colors.foreground} />
        ) : (
          <StarIcon
            size={20}
            color={isFavorited ? colors.primary : colors.secondaryForeground}
            fill={isFavorited ? colors.primary : "transparent"}
          />
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { borderRadius: radius.xl, borderWidth: 2, borderColor: "#A07CFE" },
  pressed: { opacity: 0.7 },
  face: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.secondary,
    borderRadius: radius.xl,
  },
});
