import * as WebBrowser from "expo-web-browser";
import { useRef, useState } from "react";
import { StyleSheet, type TextInput, View } from "react-native";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input, PasswordInput } from "@/components/ui/input";
import { Message } from "@/components/ui/message";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthFooterLink } from "@/features/auth/components/auth-footer-link";
import { SocialSignIn } from "@/features/auth/components/social-sign-in";
import { TERMS_URL } from "@/features/auth/constants/auth-redirects";
import { signUpWithEmail } from "@/features/auth/services/auth-actions";
import {
  PASSWORD_REQUIREMENT_ERROR,
  PASSWORD_REQUIREMENT_TEXT,
  isValidEmail,
  isValidPassword,
} from "@/shared/utils/validation";
import { webColors } from "@/theme";

// Web: features/auth/components/signup-form.tsx. Aynı doğrulama sırası ve mesajlar.
// Terms metni web'deki /terms sayfasından açılır (tek kaynak).
export default function SignupScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [socialBusy, setSocialBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const confirmRef = useRef<TextInput>(null);

  async function handleSubmit() {
    setError(null);

    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (!isValidPassword(password)) {
      setError(PASSWORD_REQUIREMENT_ERROR);
      return;
    }

    if (!acceptedTerms) {
      setError("You must accept the Terms and Conditions to create an account");
      return;
    }

    setLoading(true);
    const result = await signUpWithEmail(name, email, password);
    setLoading(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    // Oturum geldiyse root layout yönlendirir; gelmediyse e-posta onayı bekleniyor.
    if (result.needsEmailConfirmation) setSuccess(true);
  }

  return (
    <Screen scroll contentStyle={styles.content}>
      <AuthCard
        title="Sign Up"
        headerColor={webColors.authHeaderSignup}
        image={require("../../assets/images/form/create-account-form-header.png")}
      >
        {success ? (
          <FieldGroup>
            <Message tone="success">Check your email to confirm your account. Then you can sign in.</Message>
            <AuthFooterLink prompt="Already confirmed?" label="Sign in" href="/login" />
          </FieldGroup>
        ) : (
          <FieldGroup>
            {error ? <Message tone="error">{error}</Message> : null}
            <Field label="Full Name">
              <Input
                placeholder="Chess Volt"
                value={name}
                onChangeText={setName}
                editable={!loading}
                autoComplete="name"
                textContentType="name"
                returnKeyType="next"
                onSubmitEditing={() => emailRef.current?.focus()}
                submitBehavior="submit"
              />
            </Field>
            <Field
              label="Email"
              description="We'll only use your email to contact you. We won't share it with anyone else."
            >
              <Input
                ref={emailRef}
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
            <View style={styles.passwordGroup}>
              <Field label="Password">
                <PasswordInput
                  ref={passwordRef}
                  value={password}
                  onChangeText={setPassword}
                  editable={!loading}
                  autoComplete="new-password"
                  textContentType="newPassword"
                  returnKeyType="next"
                  onSubmitEditing={() => confirmRef.current?.focus()}
                  submitBehavior="submit"
                />
              </Field>
              <Field label="Confirm Password">
                <PasswordInput
                  ref={confirmRef}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  editable={!loading}
                  autoComplete="new-password"
                  textContentType="newPassword"
                  returnKeyType="done"
                />
              </Field>
              <Text variant="muted">{PASSWORD_REQUIREMENT_TEXT}</Text>
            </View>
            <View style={styles.termsRow}>
              <Checkbox
                checked={acceptedTerms}
                onCheckedChange={setAcceptedTerms}
                disabled={loading}
                accessibilityLabel="I agree to the Terms and Conditions"
              />
              <Text style={styles.termsText}>
                <Text onPress={() => !loading && setAcceptedTerms((prev) => !prev)}>I agree to the </Text>
                <Text style={styles.termsLink} onPress={() => void WebBrowser.openBrowserAsync(TERMS_URL)}>
                  Terms and Conditions
                </Text>
              </Text>
            </View>
            <View style={styles.actions}>
              <Button
                variant="volt"
                label="Create Account"
                loading={loading}
                disabled={!acceptedTerms || socialBusy}
                onPress={handleSubmit}
                fullWidth
              />
              <SocialSignIn mode="signup" disabled={loading} onBusyChange={setSocialBusy} onError={setError} />
            </View>
            <AuthFooterLink prompt="Already have an account?" label="Sign in" href="/login" />
          </FieldGroup>
        )}
      </AuthCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: "center" },
  passwordGroup: { gap: 12 },
  termsRow: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  termsText: { flex: 1, lineHeight: 20 },
  termsLink: { textDecorationLine: "underline" },
  actions: { gap: 12 },
});
