import type { ReactNode } from "react";
import { StyleSheet, View, type ViewProps } from "react-native";

import { Text } from "@/components/ui/text";
import { spacing } from "@/theme";

// Web: components/ui/field.tsx → FieldGroup (gap-7), Field (gap-3), FieldLabel, FieldDescription, FieldError.
export function FieldGroup({ style, ...props }: ViewProps) {
  return <View style={[styles.group, style]} {...props} />;
}

type FieldProps = {
  label?: string;
  /** Etiket satırının sağı (ör. "Forgot your password?"). */
  labelAccessory?: ReactNode;
  description?: string;
  error?: string | null;
  children: ReactNode;
};

export function Field({ label, labelAccessory, description, error, children }: FieldProps) {
  return (
    <View style={styles.field}>
      {label || labelAccessory ? (
        <View style={styles.labelRow}>
          {label ? <Text variant="label">{label}</Text> : null}
          {labelAccessory}
        </View>
      ) : null}
      {children}
      {description ? <Text variant="muted">{description}</Text> : null}
      {error ? <Text variant="error">{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 28 },
  field: { gap: spacing[3] },
  labelRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});
