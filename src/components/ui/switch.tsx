import { Switch as RNSwitch, type SwitchProps } from "react-native";

import { colors } from "@/theme";

// Web: components/ui/switch.tsx → açıkken bg-primary, kapalıyken bg-input.
export function Switch(props: SwitchProps) {
  return (
    <RNSwitch
      trackColor={{ false: colors.input, true: colors.primary }}
      thumbColor={colors.foreground}
      ios_backgroundColor={colors.input}
      {...props}
    />
  );
}
