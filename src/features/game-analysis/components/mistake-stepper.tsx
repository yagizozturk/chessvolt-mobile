import CheckIcon from "lucide-react-native/icons/check";
import { Image, Pressable, StyleSheet, View } from "react-native";

import type { CriticalMomentQuality } from "@/api/types/critical-moment";
import type { GameAnalysisMistake } from "@/api/types/game-analysis-mistake";
import { Text } from "@/components/ui/text";
import { colors, fontSize, radius, spacing, webColors, withAlpha } from "@/theme";

// ================================================================================================
// Web: features/game-analysis/components/game-analysis-mistake-stepper.tsx. İki sütunlu liste: sıra numarası
// (çözülünce tik), kalite etiketi, "Played X", hamle numarası ve kalite ikonu. Seçili hata sarı, çözülen yeşil.
// ================================================================================================

const QUALITY_ICONS = {
  blunder: require("../../../../assets/images/tag/icon-blunder.png"),
  miss: require("../../../../assets/images/tag/icon-miss.png"),
  mistake: require("../../../../assets/images/tag/icon-mistake.png"),
};

function qualityLabel(quality: CriticalMomentQuality) {
  if (quality === "blunder") return "Blunder";
  if (quality === "miss") return "Miss";
  return "Mistake";
}

function mistakeTitle(mistake: GameAnalysisMistake, originalMoveByPly: Record<number, string>) {
  const originalMove = originalMoveByPly[mistake.ply]?.trim();
  if (originalMove) return `Played ${originalMove}`;

  const title = mistake.title.trim();
  return /^played\s+/i.test(title) ? title : "Original game move";
}

export function MistakeStepper({
  mistakes,
  originalMoveByPly,
  qualityByPly,
  activeMistakeId,
  completedMistakeIds,
  onSelectMistake,
}: {
  mistakes: GameAnalysisMistake[];
  originalMoveByPly: Record<number, string>;
  qualityByPly: Record<number, CriticalMomentQuality>;
  activeMistakeId: string | null;
  completedMistakeIds: Set<string>;
  onSelectMistake: (mistakeId: string) => void;
}) {
  return (
    <View style={styles.grid} accessibilityLabel="Game analysis mistakes">
      {mistakes.map((mistake, index) => {
        const active = mistake.id === activeMistakeId;
        const completed = completedMistakeIds.has(mistake.id);
        const quality = qualityByPly[mistake.ply] ?? mistake.quality;
        const title = mistakeTitle(mistake, originalMoveByPly);
        const moveNumber = Math.floor(mistake.ply / 2);
        const icon =
          quality === "blunder"
            ? QUALITY_ICONS.blunder
            : quality === "miss"
              ? QUALITY_ICONS.miss
              : QUALITY_ICONS.mistake;

        return (
          <Pressable
            key={mistake.id}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`Mistake ${index + 1}: ${title}${completed ? ", solved" : ""}`}
            onPress={() => onSelectMistake(mistake.id)}
            style={({ pressed }) => [
              styles.item,
              active && styles.active,
              completed && styles.completed,
              pressed && styles.pressed,
            ]}
          >
            <View style={[styles.number, completed && styles.numberCompleted]}>
              {completed ? (
                <CheckIcon size={18} color={webColors.white} strokeWidth={3} />
              ) : (
                <Text style={styles.numberText}>{index + 1}</Text>
              )}
            </View>
            <View style={styles.text}>
              <Text style={[styles.quality, { color: quality === "blunder" ? colors.destructive : colors.primary }]}>
                {qualityLabel(quality)}
              </Text>
              <Text style={styles.title} numberOfLines={2}>
                {title}
              </Text>
              <Text variant="small">Move {moveNumber}</Text>
            </View>
            <Image source={icon} style={styles.icon} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing[3] },
  item: {
    flexBasis: "47%",
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing[2],
  },
  active: { borderColor: colors.primary },
  completed: { borderColor: webColors.green500, backgroundColor: withAlpha(webColors.green500, 0.15) },
  pressed: { backgroundColor: withAlpha(colors.muted, 0.5) },
  number: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  numberCompleted: { backgroundColor: webColors.green500 },
  numberText: { fontSize: fontSize.sm, fontWeight: "700" },
  text: { flex: 1, minWidth: 0, gap: 1 },
  quality: { fontSize: fontSize.xs, fontWeight: "700" },
  title: { fontSize: fontSize.sm, fontWeight: "500", lineHeight: 17 },
  icon: { width: 28, height: 28 },
});
