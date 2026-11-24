import { Link } from "expo-router";
import { useRef, useState } from "react";
import { StyleSheet, type TextInput, View } from "react-native";

import { Button } from "@/components/ui/button";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input, PasswordInput } from "@/components/ui/input";
import { Message } from "@/components/ui/message";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthFooterLink } from "@/features/auth/components/auth-footer-link";
import { SocialSignIn } from "@/features/auth/components/social-sign-in";
import { signInWithEmail } from "@/features/auth/services/auth-actions";
import { isValidEmail } from "@/shared/utils/validation";
import { webColors } from "@/theme";

// Web: features/auth/components/login-form.tsx. Başarılı girişte yönlendirmeyi root layout yapar.
export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [socialBusy, setSocialBusy] = useState(false);
  const passwordRef = useRef<TextInput>(null);

  async function handleSubmit() {
    setError(null);

    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    const result = await signInWithEmail(email, password);
    if (!result.ok) {
      setError(result.error);
      setLoading(false);
    }
  }

  return (
    <Screen scroll contentStyle={styles.content}>
      <AuthCard
        title="Login"
        headerColor={webColors.authHeaderLogin}
        image={require("../../assets/images/form/log-in-account-form-header.png")}
      >
        <FieldGroup>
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
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
              submitBehavior="submit"
            />
          </Field>
          <Field
            label="Password"
            labelAccessory={
              <Link href="/forgot-password" style={styles.forgotLink}>
                <Text>Forgot your password?</Text>
              </Link>
            }
          >
            <PasswordInput
              ref={passwordRef}
              value={password}
              onChangeText={setPassword}
              editable={!loading}
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={handleSubmit}
            />
          </Field>
          <View style={styles.actions}>
            <Button
              variant="volt"
              label="Login"
              loading={loading}
              disabled={socialBusy}
              onPress={handleSubmit}
              fullWidth
            />
            <SocialSignIn mode="signin" disabled={loading} onBusyChange={setSocialBusy} onError={setError} />
            <AuthFooterLink prompt="Don't have an account?" label="Sign up" href="/signup" />
          </View>
        </FieldGroup>
      </AuthCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: "center" },
  forgotLink: { textDecorationLine: "underline" },
  actions: { gap: 12 },
});
