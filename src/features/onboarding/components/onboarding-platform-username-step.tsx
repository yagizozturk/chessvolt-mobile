import { Image, type ImageSourcePropType, StyleSheet, View } from "react-native";

import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { radius } from "@/theme";

// Web: features/onboarding/components/onboarding-platform-username-step.tsx
type OnboardingPlatformUsernameStepProps = {
  chesscomUsername: string;
  lichessUsername: string;
  onChesscomUsernameChange: (value: string) => void;
  onLichessUsernameChange: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
};

function PlatformField({
  logo,
  logoSize,
  placeholder,
  value,
  onChangeText,
  disabled,
  onSubmit,
  returnKeyType,
}: {
  logo: ImageSourcePropType;
  logoSize: { width: number; height: number };
  placeholder: string;
  value: string;
  onChangeText: (value: string) => void;
  disabled: boolean;
  onSubmit?: () => void;
  returnKeyType: "next" | "done";
}) {
  return (
    <View style={styles.field}>
      <View style={styles.logoBox}>
        <Image source={logo} style={[styles.logo, logoSize]} resizeMode="contain" accessibilityIgnoresInvertColors />
      </View>
      <Input
        accessibilityLabel={placeholder}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        editable={!disabled}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="off"
        spellCheck={false}
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmit}
      />
    </View>
  );
}

export function OnboardingPlatformUsernameStep({
  chesscomUsername,
  lichessUsername,
  onChesscomUsernameChange,
  onLichessUsernameChange,
  onSubmit,
  disabled = false,
}: OnboardingPlatformUsernameStepProps) {
  return (
    <View style={styles.section}>
      <View style={styles.heading}>
        <Text variant="heading" accessibilityRole="header" style={styles.center}>
          Connect your accounts
        </Text>
        <Text variant="muted" style={styles.center}>
          Add your Chess.com and Lichess usernames so we can import your games and you can practice your mistakes.
        </Text>
      </View>

      <View style={styles.fields}>
        <PlatformField
          logo={require("../../../../assets/images/form/chess-com-logo-round.png")}
          logoSize={{ width: 120, height: 112 }}
          placeholder="Chess.com username"
          value={chesscomUsername}
          onChangeText={onChesscomUsernameChange}
          disabled={disabled}
          returnKeyType="next"
        />
        <PlatformField
          logo={require("../../../../assets/images/form/lichess-logo.png")}
          logoSize={{ width: 80, height: 80 }}
          placeholder="Lichess username"
          value={lichessUsername}
          onChangeText={onLichessUsernameChange}
          disabled={disabled}
          onSubmit={onSubmit}
          returnKeyType="done"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 16 },
  heading: { gap: 8 },
  center: { textAlign: "center" },
  fields: { gap: 24 },
  field: { gap: 8 },
  logoBox: { height: 112, alignItems: "center", justifyContent: "center" },
  logo: { borderRadius: radius.xl },
});
