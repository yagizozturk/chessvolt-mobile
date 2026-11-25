import ArrowRightIcon from "lucide-react-native/icons/arrow-right";
import ClockIcon from "lucide-react-native/icons/clock";
import FlameIcon from "lucide-react-native/icons/flame";
import TargetIcon from "lucide-react-native/icons/target";
import TrophyIcon from "lucide-react-native/icons/trophy";
import type { ReactNode } from "react";
import { ActivityIndicator, Modal, Pressable, StyleSheet, View } from "react-native";

import type { VoltScoreResult } from "@/api/types/volt.types";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { VoltBattery } from "@/components/volt-battery/volt-battery";
import { formatAttemptDurationMs } from "@/shared/user-sequence-attempt/format-attempt-duration";
import type { MoveSequenceCompleteDialogStats } from "@/shared/user-sequence-attempt/sequence-complete-dialog-stats";
import { isValidVoltScore } from "@/shared/volt/is-valid-volt-score";
import { getFillPercent } from "@/shared/volt/volt-config";
import { colors, fontSize, radius, spacing, webColors } from "@/theme";

// ================================================================================================
// Web: components/solve-success-dialog/solve-success-dialog.tsx. Kupa, başlık, deneme istatistikleri
// (Accuracy / Max streak / Time) ve devam düğmesi. Volt skoru dönerse toplam pil gösterilir; hesaplanırken
// "Volt score is calculating". Konfeti ve gün dökümü v1.0'da yok.
// ================================================================================================

type SolveSuccessDialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  buttonLabel: string;
  onContinue: () => void;
  stats: MoveSequenceCompleteDialogStats | null;
  voltScore?: VoltScoreResult | null;
  isVoltScoreLoading?: boolean;
};

function Stat({ icon, label, value, color }: { icon: ReactNode; label: string; value: string; color: string }) {
  return (
    <View style={[styles.stat, { backgroundColor: color }]}>
      {icon}
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export function SolveSuccessDialog({
  open,
  onClose,
  title,
  buttonLabel,
  onContinue,
  stats,
  voltScore = null,
  isVoltScoreLoading = false,
}: SolveSuccessDialogProps) {
  return (
    <Modal transparent visible={open} animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose} accessibilityLabel="Close">
        <Pressable style={styles.dialog} onPress={() => undefined}>
          <TrophyIcon size={72} color={colors.primary} />
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>

          {stats ? (
            <View style={styles.stats}>
              <Stat
                icon={<TargetIcon size={18} color={webColors.white} />}
                label="Accuracy"
                value={stats.accuracyPercent == null ? "—" : `${stats.accuracyPercent}%`}
                color={webColors.emerald500}
              />
              <Stat
                icon={<FlameIcon size={18} color={webColors.white} />}
                label="Max streak"
                value={String(stats.maxCorrectStreak)}
                color={webColors.rose500}
              />
              <Stat
                icon={<ClockIcon size={18} color={webColors.white} />}
                label="Time"
                value={formatAttemptDurationMs(stats.durationMs) ?? "—"}
                color={webColors.sky500}
              />
            </View>
          ) : null}

          {isVoltScoreLoading ? (
            <View style={styles.volt}>
              <Text variant="muted">Volt score is calculating</Text>
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : isValidVoltScore(voltScore) ? (
            <View style={styles.volt}>
              <Text variant="muted" style={styles.voltLabel}>
                Total Volt Score
              </Text>
              <VoltBattery percent={getFillPercent(voltScore.volt, voltScore.maxVolt)} width={150} />
            </View>
          ) : null}

          <Button
            label={buttonLabel}
            iconEnd={<ArrowRightIcon size={18} color={webColors.white} />}
            onPress={onContinue}
            fullWidth
          />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    alignItems: "center",
    justifyContent: "center",
    padding: spacing[4],
  },
  dialog: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    borderWidth: 2,
    borderColor: "#A07CFE",
    padding: spacing[6],
    gap: spacing[4],
    alignItems: "center",
  },
  title: { fontSize: fontSize["2xl"], fontWeight: "700", textAlign: "center" },
  stats: { flexDirection: "row", gap: spacing[2], alignSelf: "stretch" },
  stat: { flex: 1, alignItems: "center", gap: 2, borderRadius: radius.lg, paddingVertical: spacing[3] },
  statValue: { fontSize: fontSize.xl, fontWeight: "700", color: webColors.white },
  statLabel: { fontSize: fontSize.xs, color: webColors.white },
  volt: { alignItems: "center", gap: spacing[2] },
  voltLabel: { fontWeight: "500" },
});
