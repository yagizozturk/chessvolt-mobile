import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet } from "react-native";

import { Button } from "@/components/ui/button";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Message } from "@/components/ui/message";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthFooterLink } from "@/features/auth/components/auth-footer-link";
import { sendPasswordResetEmail } from "@/features/auth/services/password-actions";
import { isValidEmail } from "@/shared/utils/validation";
import { webColors } from "@/theme";

// Web: features/auth/components/forgot-password-form.tsx
export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setError(null);

    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    const result = await sendPasswordResetEmail(email);
    setLoading(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }
    setSuccess(true);
  }

  return (
    <Screen scroll contentStyle={styles.content}>
      <AuthCard
        title="Reset password"
        headerColor={webColors.authHeaderLogin}
        image={require("../../assets/images/form/log-in-form-header.png")}
      >
        <FieldGroup>
          <Text variant="muted">Enter your email and we&apos;ll send you a link to reset your password</Text>
          {success ? (
            <>
              <Message tone="success">
                Check your email for the reset link. Open it on this phone to continue in the app.
              </Message>
              <Button variant="volt" label="Back to login" onPress={() => router.replace("/login")} fullWidth />
            </>
          ) : (
            <>
              {error ? <Message tone="error">{error}</Message> : null}
              <Field label="Email">
                <Input
                  placeholder="m@example.com"
                  value={email}
                  onChangeText={setEmail}
                  editable={!loading}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  textContentType="emailAddress"
                  returnKeyType="send"
                  onSubmitEditing={handleSubmit}
                />
              </Field>
              <Button
                variant="volt"
                label={loading ? "Sending..." : "Send reset link"}
                loading={loading}
                disabled={!email.trim()}
                onPress={handleSubmit}
                fullWidth
              />
              <AuthFooterLink prompt="Remembered it?" label="Back to login" href="/login" />
            </>
          )}
        </FieldGroup>
      </AuthCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: "center" },
});
