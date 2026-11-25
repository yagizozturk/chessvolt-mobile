import CalendarIcon from "lucide-react-native/icons/calendar";
import CircleCheckIcon from "lucide-react-native/icons/circle-check";
import CircleXIcon from "lucide-react-native/icons/circle-x";
import GlobeIcon from "lucide-react-native/icons/globe";
import { memo } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import type { VoltTrackerFavorite } from "@/api/types/volt-tracker";
import { MiniBoard } from "@/components/board/mini-board";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";
import { VoltBattery } from "@/components/volt-battery/volt-battery";
import { FavoriteButton } from "@/features/favorites/components/favorite-button";
import { getOrientationFromFen } from "@/shared/chess/get-orientation-from-fen";
import { getFillPercent } from "@/shared/volt/volt-config";
import { colors, fontSize, radius, spacing, webColors } from "@/theme";

const BOARD_SIZE = 96;
const ICON_SIZE = 14;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// ================================================================================================
// Web: features/user-favorites/components/user-favorite-game-analysis-mistakes.tsx. Hatadan önceki pozisyon,
// başlık ("Played Bc4"), kalite, tarih ve platform. Mobilde ek olarak Volt pili ve son denemenin sonucu
// (web'de puzzle kartlarında var), ve favoriden çıkarma yıldızı.
// Platform: kayıtlarda source her zaman "chesscom" (mobile-api.md → Game analysis); bu yüzden oyun kimliğinden
// çıkarılır: Chess.com uuid, Lichess 8 karakterlik id.
// ================================================================================================

function formatDate(dateStr: string) {
  try {
    return new Date(dateStr).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });
  } catch {
    return dateStr;
  }
}

type MistakeFavoriteCardProps = {
  favorite: VoltTrackerFavorite;
  onPress: (favorite: VoltTrackerFavorite) => void;
  onRemoved: (favoriteId: string) => void;
  onMessage: (message: string, tone: "info" | "error") => void;
};

export const MistakeFavoriteCard = memo(function MistakeFavoriteCard({
  favorite,
  onPress,
  onRemoved,
  onMessage,
}: MistakeFavoriteCardProps) {
  const mistake = favorite.gameAnalysisMistake;
  if (!mistake) return null;

  const platform = UUID.test(mistake.gameId) ? "chess.com" : "lichess";
  const latest = favorite.volt?.latestAttempt ?? null;
  const voltPercent = favorite.volt ? getFillPercent(favorite.volt.score.volt, favorite.volt.score.maxVolt) : null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${mistake.title}, ${mistake.quality}${voltPercent != null ? `, Volt ${voltPercent}%` : ""}`}
      onPress={() => onPress(favorite)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <MiniBoard
        fen={favorite.positionFen ?? favorite.moveSequence?.initialFen ?? ""}
        size={BOARD_SIZE}
        orientation={getOrientationFromFen(favorite.positionFen ?? undefined)}
      />
      <View style={styles.info}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={2}>
            {mistake.title}
          </Text>
          <FavoriteButton
            gameAnalysisMistakeId={mistake.id}
            isFavorited
            onFavoritedChange={(favorited) => {
              if (!favorited) onRemoved(favorite.id);
            }}
            onMessage={onMessage}
          />
        </View>
        <View style={styles.badges}>
          <Badge
            icon={<CircleXIcon size={ICON_SIZE} color={webColors.red500} />}
            label={mistake.quality === "blunder" ? "Blunder" : "Mistake"}
          />
          <Badge
            icon={<CalendarIcon size={ICON_SIZE} color={colors.primary} />}
            label={formatDate(mistake.createdAt)}
          />
          <Badge icon={<GlobeIcon size={ICON_SIZE} color={webColors.emerald500} />} label={platform} />
          {latest?.status === "completed" ? (
            <Badge icon={<CircleCheckIcon size={ICON_SIZE} color={webColors.green500} />} label="Solved" />
          ) : latest?.status === "failed" ? (
            <Badge icon={<CircleXIcon size={ICON_SIZE} color={colors.destructive} />} label="Failed" />
          ) : null}
        </View>
        {voltPercent != null ? (
          <View style={styles.volt}>
            <VoltBattery percent={voltPercent} width={80} />
            <Text variant="small">{latest ? "Volt score" : "Not practiced yet"}</Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    gap: spacing[4],
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderBottomWidth: 6,
    borderBottomColor: colors.cardShadow,
    padding: spacing[4],
  },
  pressed: { opacity: 0.8 },
  info: { flex: 1, minWidth: 0, gap: spacing[2] },
  titleRow: { flexDirection: "row", alignItems: "flex-start", gap: spacing[2] },
  title: { flex: 1, fontSize: fontSize.lg, fontWeight: "700" },
  badges: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  volt: { flexDirection: "row", alignItems: "center", gap: spacing[2] },
});
