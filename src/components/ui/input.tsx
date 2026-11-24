import EyeIcon from "lucide-react-native/icons/eye";
import EyeOffIcon from "lucide-react-native/icons/eye-off";
import { forwardRef, useState } from "react";
import { Pressable, StyleSheet, TextInput, type TextInputProps, View } from "react-native";

import { colors, fontFamily, fontSize, radius, withAlpha } from "@/theme";

// Web: components/ui/input.tsx → h-9 rounded-3xl bg-input/50 px-3. Mobilde dokunma alanı için 44.
export const Input = forwardRef<TextInput, TextInputProps & { invalid?: boolean }>(function Input(
  { style, editable = true, invalid = false, ...props },
  ref,
) {
  return (
    <TextInput
      ref={ref}
      placeholderTextColor={colors.mutedForeground}
      selectionColor={colors.primary}
      editable={editable}
      style={[styles.input, invalid && styles.invalid, !editable && styles.disabled, style]}
      {...props}
    />
  );
});

// Web: login/signup formlarındaki göster/gizle butonlu şifre alanı.
export const PasswordInput = forwardRef<TextInput, Omit<TextInputProps, "secureTextEntry"> & { invalid?: boolean }>(
  function PasswordInput({ editable = true, ...props }, ref) {
    const [visible, setVisible] = useState(false);

    return (
      <View>
        <Input
          ref={ref}
          editable={editable}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.passwordInput}
          {...props}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={visible ? "Hide password" : "Show password"}
          disabled={!editable}
          hitSlop={8}
          onPress={() => setVisible((prev) => !prev)}
          style={styles.eyeButton}
        >
          {visible ? (
            <EyeIcon size={16} color={colors.mutedForeground} />
          ) : (
            <EyeOffIcon size={16} color={colors.mutedForeground} />
          )}
        </Pressable>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  input: {
    minHeight: 44,
    borderRadius: radius["3xl"],
    borderWidth: 1,
    borderColor: "transparent",
    backgroundColor: withAlpha(colors.input, 0.075),
    paddingHorizontal: 14,
    color: colors.foreground,
    fontFamily: fontFamily.regular,
    fontSize: fontSize.base,
  },
  invalid: { borderColor: withAlpha(colors.destructive, 0.5) },
  disabled: { opacity: 0.5 },
  passwordInput: { paddingRight: 44 },
  eyeButton: {
    position: "absolute",
    right: 6,
    top: 0,
    bottom: 0,
    width: 32,
    alignItems: "center",
    justifyContent: "center",
  },
});
