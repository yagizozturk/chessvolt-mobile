import ChessPawnIcon from "lucide-react-native/icons/chess-pawn";
import CircleIcon from "lucide-react-native/icons/circle";
import CircleCheckIcon from "lucide-react-native/icons/circle-check";
import ClockIcon from "lucide-react-native/icons/clock";
import SwordsIcon from "lucide-react-native/icons/swords";
import { memo, useMemo } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import type { PlatformGame } from "@/api/types/platform-game";
import { MiniBoard } from "@/components/board/mini-board";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";
import { formatPlayedAt } from "@/shared/game-analysis/format-played-at";
import { getGameResult } from "@/shared/game-analysis/get-game-result";
import {
  getImportedGameDisplayFen,
  getImportedGameMoveCountLabel,
} from "@/shared/game-analysis/get-imported-game-display-info";
import { getPlayerUsernames } from "@/shared/game-analysis/get-player-usernames";
import { colors, fontSize, radius, spacing, webColors } from "@/theme";

const BOARD_SIZE = 96;
const ICON_SIZE = 14;

// ================================================================================================
// Web: features/game-analysis/components/user-played-games-board.tsx. Son pozisyon, rakip, platform ve tarih,
// zaman kontrolü, sonuç, hamle sayısı. Mobilde ek olarak oyuncunun rengi ve "Analyzed" işareti.
// ================================================================================================
type PlatformGameCardProps = {
  game: PlatformGame;
  searchedUsername: string;
  analyzed: boolean | undefined;
  onPress: (game: PlatformGame) => void;
};

function capitalize(value: string) {
  return value ? value[0].toUpperCase() + value.slice(1) : value;
}

export const PlatformGameCard = memo(function PlatformGameCard({
  game,
  searchedUsername,
  analyzed,
  onPress,
}: PlatformGameCardProps) {
  const { opponent, youAreWhite, youAreBlack } = getPlayerUsernames(game, searchedUsername);
  const title = opponent ? `vs ${opponent.username}` : `${game.white.username} vs ${game.black.username}`;
  const fen = useMemo(() => getImportedGameDisplayFen(game.pgn), [game.pgn]);
  const moveCountLabel = useMemo(() => getImportedGameMoveCountLabel(game.pgn), [game.pgn]);
  const playedAt = formatPlayedAt(game.end_time);
  const result = getGameResult(game, searchedUsername);
  const platformLabel = game.source === "lichess" ? "Lichess" : "Chess.com";
  const color = youAreWhite ? "white" : youAreBlack ? "black" : null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${platformLabel}${playedAt ? `, ${playedAt}` : ""}${analyzed ? ", analyzed" : ""}`}
      onPress={() => onPress(game)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <MiniBoard fen={fen} size={BOARD_SIZE} orientation={youAreBlack ? "black" : "white"} />
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <View style={styles.badges}>
          <Badge
            icon={<ChessPawnIcon size={ICON_SIZE} color={webColors.emerald500} />}
            label={playedAt ? `${platformLabel} • ${playedAt}` : platformLabel}
          />
          {analyzed ? (
            <Badge icon={<CircleCheckIcon size={ICON_SIZE} color={webColors.green500} />} label="Analyzed" />
          ) : null}
          {color ? (
            <Badge
              icon={
                <CircleIcon
                  size={ICON_SIZE}
                  color={colors.mutedForeground}
                  fill={color === "white" ? webColors.white : "#000000"}
                />
              }
              label={color === "white" ? "White" : "Black"}
            />
          ) : null}
          {game.time_class ? (
            <Badge
              icon={<ClockIcon size={ICON_SIZE} color={webColors.blue500} />}
              label={capitalize(game.time_class)}
            />
          ) : null}
          {result ? (
            <Badge icon={<SwordsIcon size={ICON_SIZE} color={webColors.red500} />} label={capitalize(result)} />
          ) : null}
          {moveCountLabel ? (
            <Badge icon={<ChessPawnIcon size={ICON_SIZE} color={colors.primary} />} label={moveCountLabel} />
          ) : null}
        </View>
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
  title: { fontSize: fontSize.lg, fontWeight: "700" },
  badges: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
});
