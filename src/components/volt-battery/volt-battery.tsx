import ZapIcon from "lucide-react-native/icons/zap";
import { StyleSheet, View } from "react-native";

import { Text } from "@/components/ui/text";
import { VOLT_CONFIG, roundPercent } from "@/shared/volt/volt-config";
import { colors } from "@/theme";

// ================================================================================================
// Web: components/volt-battery/volt-battery.tsx. Gri çerçeve, sağda çıkıntı, soldan dolan dolgu ve içinde
// Zap + yüzde. %30 ve altı kırmızı, üstü yeşil. Ölçüler genişliğe oranlı (web'de em; burada width / 20).
// ================================================================================================
export const VOLT_BATTERY_GOOD_COLOR = "#55c057";
export const VOLT_BATTERY_LOW_COLOR = "#d94a32";
const TEXT_ON_FILL_COLOR = "#1f1f1f";

export function VoltBattery({
  percent,
  width = 120,
  showReadout = true,
}: {
  percent: number;
  width?: number;
  showReadout?: boolean;
}) {
  const target = roundPercent(percent);
  const em = width / 20;
  const fillColor = target <= VOLT_CONFIG.lowFillPercent ? VOLT_BATTERY_LOW_COLOR : VOLT_BATTERY_GOOD_COLOR;
  const outline = colors.mutedForeground;
  const readoutColor = target >= 50 ? TEXT_ON_FILL_COLOR : colors.foreground;

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="Volt battery"
      accessibilityValue={{ min: 0, max: 100, now: target, text: `${target}% charged` }}
      style={[styles.root, { width }]}
    >
      <View
        style={[
          styles.body,
          {
            height: 9 * em,
            borderRadius: 1.7 * em,
            borderWidth: Math.max(1.5, 0.6 * em),
            borderColor: outline,
            padding: Math.max(1, 0.7 * em),
          },
        ]}
      >
        <View style={styles.inner}>
          {target > 0 ? (
            <View
              style={[
                styles.fill,
                { width: `${target}%`, minWidth: 1.2 * em, borderRadius: 0.8 * em, backgroundColor: fillColor },
              ]}
            />
          ) : null}
          {showReadout ? (
            <View style={styles.readout}>
              <ZapIcon size={2.7 * em} color={readoutColor} fill={readoutColor} strokeWidth={0} />
              <Text style={{ fontSize: 3.4 * em, lineHeight: 3.8 * em, fontWeight: "700", color: readoutColor }}>
                %{target}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
      <View
        style={{
          width: Math.max(2, 1.1 * em),
          height: 3.2 * em,
          borderTopRightRadius: 1.6 * em,
          borderBottomRightRadius: 1.6 * em,
          backgroundColor: outline,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flexDirection: "row", alignItems: "center" },
  body: { flex: 1 },
  inner: { flex: 1, justifyContent: "center" },
  fill: { position: "absolute", top: 0, bottom: 0, left: 0 },
  readout: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 2 },
});
