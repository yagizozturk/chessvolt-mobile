import CheckIcon from "lucide-react-native/icons/check";
import { Pressable, StyleSheet } from "react-native";

import { colors, radius, withAlpha } from "@/theme";

// Web: components/ui/checkbox.tsx → işaretliyken bg-primary, değilken border-input.
type CheckboxProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
};

export function Checkbox({ checked, onCheckedChange, disabled = false, accessibilityLabel }: CheckboxProps) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      hitSlop={12}
      onPress={() => onCheckedChange(!checked)}
      style={[styles.box, checked && styles.checked, disabled && styles.disabled]}
    >
      {checked ? <CheckIcon size={14} strokeWidth={3} color={colors.primaryForeground} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    width: 20,
    height: 20,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.input,
    backgroundColor: withAlpha(colors.input, 0.075),
    alignItems: "center",
    justifyContent: "center",
  },
  checked: { backgroundColor: colors.primary, borderColor: colors.primary },
  disabled: { opacity: 0.5 },
});
