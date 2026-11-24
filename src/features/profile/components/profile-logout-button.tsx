import LogOutIcon from "lucide-react-native/icons/log-out";
import { useState } from "react";
import { Alert } from "react-native";

import { Button } from "@/components/ui/button";
import { signOut } from "@/features/auth/services/auth-actions";
import { webColors } from "@/theme";

// Web: features/profile/components/profile-logout-button.tsx. Sadece bu cihazdan çıkış.
export function ProfileLogoutButton() {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    const result = await signOut();
    if (!result.ok) {
      setIsLoggingOut(false);
      Alert.alert("Could not log out", result.error);
    }
  }

  return (
    <Button
      variant="volt"
      accessibilityLabel="Log out"
      loading={isLoggingOut}
      onPress={handleLogout}
      style={{ minWidth: 44 }}
    >
      {isLoggingOut ? null : <LogOutIcon size={16} color={webColors.white} />}
    </Button>
  );
}
