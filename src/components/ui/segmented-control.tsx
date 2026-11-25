import { Pressable, StyleSheet, View } from "react-native";

import { Text } from "@/components/ui/text";
import { colors, fontSize, radius } from "@/theme";

// Web: components/ui/tabs (TabsList / TabsTrigger) görünümü: muted zemin, seçili sekme kart renginde.
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View style={styles.list} accessibilityRole="tablist">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={[styles.trigger, selected && styles.selected]}
          >
            <Text style={[styles.label, selected && styles.selectedLabel]} numberOfLines={1}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { flexDirection: "row", backgroundColor: colors.muted, borderRadius: radius.lg, padding: 3, gap: 3 },
  trigger: { flex: 1, alignItems: "center", justifyContent: "center", minHeight: 36, borderRadius: radius.md },
  selected: { backgroundColor: colors.card },
  label: { fontSize: fontSize.sm, fontWeight: "500", color: colors.mutedForeground },
  selectedLabel: { color: colors.foreground },
});
