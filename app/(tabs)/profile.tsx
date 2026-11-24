import { Link } from "expo-router";
import { useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Message } from "@/components/ui/message";
import { Text } from "@/components/ui/text";
import { ProfileDeleteAccountButton } from "@/features/profile/components/profile-delete-account-button";
import { ProfileLogoutButton } from "@/features/profile/components/profile-logout-button";
import { ProfilePlatformUsernamesForm } from "@/features/profile/components/profile-platform-usernames-form";
import { ProfileSoundsSwitch } from "@/features/profile/components/profile-sounds-switch";
import { ProfileUsernameForm } from "@/features/profile/components/profile-username-form";
import { UserAvatar } from "@/features/profile/components/user-avatar";
import { refreshProfile } from "@/features/profile/services/profile-service";
import { useProfileStore } from "@/features/profile/store/profile-store";
import { getDisplayName } from "@/shared/utils/user-avatar";
import { colors, fontSize, radius, spacing } from "@/theme";

// ================================================================================================
// Web: app/(dashboard)/profile/page.tsx. Aynı kartlar + rating (sadece gösterim; sunucu yönetir).
// Aşağı çekince profil yeniden okunur (web'de yapılan değişiklikler için).
// ================================================================================================
export default function ProfileScreen() {
  const profile = useProfileStore((s) => s.profile);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);

  async function handleRefresh() {
    setRefreshing(true);
    const result = await refreshProfile();
    setRefreshError(result.ok ? null : result.error);
    setRefreshing(false);
  }

  // Root layout bu sekmeleri sadece profil yüklüyken açar.
  if (!profile) return null;

  const displayName = getDisplayName(profile);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />}
      >
        <View style={styles.pageHeader}>
          <Text style={styles.pageTitle} accessibilityRole="header">
            My Profile
          </Text>
          <Text variant="muted">View your account details as you solve puzzles and learn openings.</Text>
        </View>

        {refreshError ? <Message tone="error">{refreshError}</Message> : null}

        <Card>
          <View style={styles.identity}>
            <UserAvatar avatarUrl={profile.avatarUrl} displayName={displayName} />
            <View style={styles.identityText}>
              <ProfileUsernameForm initialUsername={profile.username} displayName={displayName} />
              <Text variant="muted">{profile.email ?? "No email on file"}</Text>
              <View style={styles.badges}>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{profile.role === "admin" ? "Admin" : "Player"}</Text>
                </View>
                {profile.currentRating !== null ? (
                  <View style={styles.badge} accessibilityLabel={`Rating ${profile.currentRating}`}>
                    <Text style={styles.badgeText}>Rating {profile.currentRating}</Text>
                  </View>
                ) : null}
              </View>
            </View>
            <ProfileLogoutButton />
          </View>
        </Card>

        <Card>
          <CardHeader
            title="Linked Chess Accounts"
            description="Save your Chess.com and Lichess usernames for game imports."
          />
          <CardContent>
            <ProfilePlatformUsernamesForm
              key={`${profile.chesscomUsername ?? ""}:${profile.lichessUsername ?? ""}`}
              initialChesscomUsername={profile.chesscomUsername}
              initialLichessUsername={profile.lichessUsername}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader title="Preferences" />
          <CardContent>
            <ProfileSoundsSwitch />
          </CardContent>
        </Card>

        <Card>
          <CardHeader
            title="Delete Account"
            description="Permanently delete your account and all of your data. This cannot be undone."
          />
          <CardContent>
            <ProfileDeleteAccountButton />
          </CardContent>
        </Card>

        {__DEV__ ? (
          <Link href="/sandbox" style={styles.devLink}>
            <Text variant="muted">Developer: open board sandbox</Text>
          </Link>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: {
    gap: spacing[8],
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    paddingBottom: spacing[10],
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
  },
  pageHeader: { gap: 4 },
  pageTitle: { fontSize: fontSize.xl, fontWeight: "700" },
  identity: { flexDirection: "row", alignItems: "flex-start", gap: spacing[4], paddingHorizontal: spacing[6] },
  identityText: { flex: 1, gap: 4 },
  badges: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingTop: 4 },
  badge: {
    backgroundColor: colors.secondary,
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  badgeText: { fontSize: fontSize.xs, fontWeight: "500", color: colors.secondaryForeground },
  devLink: { alignSelf: "center", textDecorationLine: "underline" },
});
