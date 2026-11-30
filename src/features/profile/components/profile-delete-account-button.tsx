import Trash2Icon from "lucide-react-native/icons/trash-2";
import { useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from "react-native";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Message } from "@/components/ui/message";
import { Text } from "@/components/ui/text";
import { useAuthStore } from "@/features/auth/store/auth-store";
import {
  APPLE_REAUTH_CANCELLED_MESSAGE,
  deleteAccountAndSignOut,
  hasAppleIdentity,
} from "@/features/profile/services/delete-account";
import { colors, radius, spacing } from "@/theme";

// ================================================================================================
// Web: features/profile/components/profile-delete-account-button.tsx + mobilde ikinci onay:
// 1. adım web'deki uyarı, 2. adım "DELETE" yazdırma. İstek sürerken diyalog kapanmaz.
// Apple kimliği olan hesaplarda "Delete account" Apple onay ekranını açar (services/delete-account.ts).
// ================================================================================================
const CONFIRMATION_WORD = "DELETE";

type Step = "closed" | "warning" | "confirm";

export function ProfileDeleteAccountButton() {
  const [step, setStep] = useState<Step>("closed");
  const [confirmation, setConfirmation] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const usesApple = useAuthStore((s) => hasAppleIdentity(s.session?.user));

  function open() {
    setConfirmation("");
    setError(null);
    setStep("warning");
  }

  function close() {
    if (isDeleting) return;
    setStep("closed");
  }

  async function handleDelete() {
    if (isDeleting || confirmation !== CONFIRMATION_WORD) return;
    setError(null);
    setIsDeleting(true);
    const result = await deleteAccountAndSignOut();
    // Başarıda oturum kapanır ve root layout giriş ekranına geçer; bu bileşen kaldırılır.
    if (!result.ok) {
      setError("cancelled" in result ? APPLE_REAUTH_CANCELLED_MESSAGE : result.error);
      setIsDeleting(false);
    }
  }

  return (
    <>
      <Button
        variant="destructive"
        label="Delete account"
        icon={<Trash2Icon size={16} color={colors.destructive} />}
        onPress={open}
        style={styles.trigger}
      />

      <Modal visible={step !== "closed"} transparent animationType="fade" onRequestClose={close} statusBarTranslucent>
        <KeyboardAvoidingView style={styles.backdrop} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="Close" />
          <View style={styles.dialog} accessibilityViewIsModal>
            {step === "warning" ? (
              <>
                <Text variant="title" accessibilityRole="header" style={styles.title}>
                  Delete your account?
                </Text>
                <Text variant="muted">
                  This permanently deletes your ChessVolt account and everything in it: your profile and rating, Volt
                  Tracker, game analyses and puzzle history. This cannot be undone.
                </Text>
                <View style={styles.actions}>
                  <Button variant="outline" label="Cancel" onPress={close} />
                  <Button variant="destructive" label="Delete account" onPress={() => setStep("confirm")} />
                </View>
              </>
            ) : (
              <>
                <Text variant="title" accessibilityRole="header" style={styles.title}>
                  Type {CONFIRMATION_WORD} to confirm
                </Text>
                <Text variant="muted">
                  Your account and all of its data will be deleted right away. Type {CONFIRMATION_WORD} in capital
                  letters to continue.
                  {usesApple ? " You will then confirm with your Apple ID." : ""}
                </Text>
                <Input
                  value={confirmation}
                  onChangeText={setConfirmation}
                  placeholder={CONFIRMATION_WORD}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  autoComplete="off"
                  autoFocus
                  editable={!isDeleting}
                  accessibilityLabel={`Type ${CONFIRMATION_WORD} to confirm`}
                />
                {error ? <Message tone="error">{error}</Message> : null}
                <View style={styles.actions}>
                  <Button variant="outline" label="Cancel" disabled={isDeleting} onPress={close} />
                  <Button
                    variant="destructive"
                    label="Delete account"
                    loading={isDeleting}
                    disabled={confirmation !== CONFIRMATION_WORD}
                    onPress={handleDelete}
                  />
                </View>
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: { alignSelf: "flex-start" },
  backdrop: { flex: 1, justifyContent: "center", padding: spacing[6], backgroundColor: "#000000b3" },
  dialog: {
    gap: spacing[4],
    padding: spacing[6],
    borderRadius: radius["4xl"],
    backgroundColor: colors.popover,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
  },
  title: { fontSize: 18, fontWeight: "600" },
  actions: { flexDirection: "row", justifyContent: "flex-end", gap: spacing[2], flexWrap: "wrap" },
});
