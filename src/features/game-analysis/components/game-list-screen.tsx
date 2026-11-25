import { useRouter } from "expo-router";
import CircleAlertIcon from "lucide-react-native/icons/circle-alert";
import Link2Icon from "lucide-react-native/icons/link-2";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import type { PlatformGame } from "@/api/types/platform-game";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Message } from "@/components/ui/message";
import { PageHeader } from "@/components/ui/page-header";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { PlatformGameCard } from "@/features/game-analysis/components/platform-game-card";
import { useAnalyzedStatus } from "@/features/game-analysis/hooks/use-analyzed-status";
import { type GameSource, useGameList } from "@/features/game-analysis/hooks/use-game-list";
import { usePlatformGamesStore } from "@/features/game-analysis/store/platform-games-store";
import { useProfileStore } from "@/features/profile/store/profile-store";
import { colors, spacing } from "@/theme";

// ================================================================================================
// Analyze sekmesi (web: app/(dashboard)/game-analysis/page.tsx). Web'de kullanıcı adı formla aranır; mobilde
// profildeki bağlı hesaplar kullanılır (Chess.com / Lichess sekmesi). Kullanıcı adı yoksa profile yönlendirir.
// ================================================================================================
export function GameListScreen() {
  const router = useRouter();
  const profile = useProfileStore((state) => state.profile);
  const chesscomUsername = profile?.chesscomUsername?.trim() || null;
  const lichessUsername = profile?.lichessUsername?.trim() || null;

  const sources = useMemo(() => {
    const list: { value: GameSource; label: string }[] = [];
    if (chesscomUsername) list.push({ value: "chesscom", label: "Chess.com" });
    if (lichessUsername) list.push({ value: "lichess", label: "Lichess" });
    return list;
  }, [chesscomUsername, lichessUsername]);

  const [selected, setSelected] = useState<GameSource>("chesscom");
  const source: GameSource | null = sources.some((item) => item.value === selected)
    ? selected
    : (sources[0]?.value ?? null);
  const username = source === "chesscom" ? chesscomUsername : source === "lichess" ? lichessUsername : null;

  const chesscom = useGameList("chesscom", chesscomUsername);
  const lichess = useGameList("lichess", lichessUsername);
  const list = source === "lichess" ? lichess : chesscom;
  useAnalyzedStatus(list.games);
  const analyzedById = usePlatformGamesStore((state) => state.analyzedById);

  // Kullanıcı adı değişince (profilde) liste baştan yüklenir; useGameList bunu kendi yapar.
  useEffect(() => {
    if (source) setSelected(source);
  }, [source]);

  const openGame = useCallback(
    (game: PlatformGame) => router.push({ pathname: "/game-analysis/[gameId]", params: { gameId: game.uuid } }),
    [router],
  );

  const header = (
    <View style={styles.header}>
      <PageHeader
        title="Analyze Your Chess.com and Lichess Games"
        description="Analyze your chess.com and lichess.org games and find your mistakes."
      />
      {sources.length > 1 && source ? (
        <SegmentedControl options={sources} value={source} onChange={setSelected} />
      ) : null}
      {list.status === "ready" && list.error ? <Message tone="error">{list.error}</Message> : null}
    </View>
  );

  if (!source || !username) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.content}>
          {header}
          <EmptyState
            icon={<Link2Icon size={40} color={colors.primary} />}
            title="Connect your accounts"
            message="Add your Chess.com or Lichess username in your profile to see your recent games here."
            action={<Button label="Go to profile" onPress={() => router.navigate("/profile")} fullWidth />}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <FlatList
        data={list.status === "ready" ? list.games : []}
        keyExtractor={(game) => `${game.source}-${game.uuid}`}
        renderItem={({ item }) => (
          <PlatformGameCard
            game={item}
            searchedUsername={username.toLowerCase()}
            analyzed={analyzedById[item.uuid]}
            onPress={openGame}
          />
        )}
        ListHeaderComponent={header}
        ListEmptyComponent={
          list.status === "loading" || list.status === "idle" ? (
            <ActivityIndicator style={styles.loading} color={colors.primary} size="large" />
          ) : list.status === "error" ? (
            <EmptyState
              icon={<CircleAlertIcon size={40} color={colors.destructive} />}
              message={list.error ?? "Could not load your games."}
              action={<Button label="Try again" onPress={() => void list.reload()} fullWidth />}
            />
          ) : (
            <EmptyState
              icon={<CircleAlertIcon size={40} color={colors.destructive} />}
              message={`No games found for ${username} yet.`}
            />
          )
        }
        ListFooterComponent={
          list.status === "ready" && (list.hasMore || list.loadMoreError) ? (
            <View style={styles.footer}>
              {list.loadMoreError ? <Message tone="error">{list.loadMoreError}</Message> : null}
              <Button
                label={list.loadingMore ? "Loading…" : "Load more"}
                loading={list.loadingMore}
                onPress={() => void list.loadMore()}
              />
            </View>
          ) : null
        }
        refreshControl={
          <RefreshControl
            refreshing={list.refreshing}
            onRefresh={() => void list.refresh()}
            tintColor={colors.primary}
          />
        }
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={Separator}
      />
    </SafeAreaView>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: {
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    paddingBottom: spacing[10],
    gap: spacing[4],
  },
  listContent: {
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    paddingBottom: spacing[10],
  },
  header: { gap: spacing[4], marginBottom: spacing[4] },
  loading: { marginTop: spacing[10] },
  footer: { gap: spacing[3], marginTop: spacing[4], alignItems: "center" },
  separator: { height: spacing[4] },
});
