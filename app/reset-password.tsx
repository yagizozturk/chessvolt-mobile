import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Field, FieldGroup } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/input";
import { Message } from "@/components/ui/message";
import { Screen } from "@/components/ui/screen";
import { signOut } from "@/features/auth/services/auth-actions";
import { updatePasswordAndSignOut } from "@/features/auth/services/password-actions";
import { PASSWORD_REQUIREMENT_ERROR, isValidPassword } from "@/shared/utils/validation";

// ================================================================================================
// Web: features/auth/components/update-password-form.tsx. Şifre sıfırlama linkiyle açılan oturumda
// root layout buraya yönlendirir. Kaydedince çıkış yapılır; giriş ekranında yeni şifreyle girilir.
// Web'deki toast yerine giriş ekranına dönüş yeterli (çıkışla birlikte guard (auth)'a geçer).
// ================================================================================================
export default function ResetPasswordScreen() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (!isValidPassword(password)) {
      setError(PASSWORD_REQUIREMENT_ERROR);
      return;
    }

    setLoading(true);
    const result = await updatePasswordAndSignOut(password);
    if (!result.ok) {
      setError(result.error);
      setLoading(false);
    }
  }

  return (
    <Screen scroll contentStyle={styles.content}>
      <Card>
        <CardHeader
          title="Choose a new password"
          description="Choose a new password. You will be signed out so you can sign in again."
        />
        <CardContent>
          <FieldGroup>
            {error ? <Message tone="error">{error}</Message> : null}
            <Field label="New password">
              <PasswordInput
                value={password}
                onChangeText={setPassword}
                editable={!loading}
                autoComplete="new-password"
                textContentType="newPassword"
              />
            </Field>
            <Field label="Confirm new password">
              <PasswordInput
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                editable={!loading}
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
              />
            </Field>
            <View style={styles.actions}>
              <Button
                variant="volt"
                label={loading ? "Saving…" : "Update password"}
                loading={loading}
                onPress={handleSubmit}
                fullWidth
              />
              <Button variant="link" label="Cancel" disabled={loading} onPress={() => void signOut()} />
            </View>
          </FieldGroup>
        </CardContent>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: "center" },
  actions: { gap: 12, alignItems: "stretch" },
});
