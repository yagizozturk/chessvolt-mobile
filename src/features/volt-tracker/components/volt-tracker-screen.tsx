import { useRouter } from "expo-router";
import CircleAlertIcon from "lucide-react-native/icons/circle-alert";
import SearchIcon from "lucide-react-native/icons/search";
import StarIcon from "lucide-react-native/icons/star";
import { useCallback, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import type { VoltTrackerFavorite } from "@/api/types/volt-tracker";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Message } from "@/components/ui/message";
import { PageHeader } from "@/components/ui/page-header";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Text } from "@/components/ui/text";
import { useToast } from "@/components/ui/toast";
import { MistakeFavoriteCard } from "@/features/volt-tracker/components/mistake-favorite-card";
import { useVoltTracker } from "@/features/volt-tracker/hooks/use-volt-tracker";
import { getSearchFilteredFavorites, getSortedFavorites } from "@/features/volt-tracker/utilities/filter-favorites";
import { DEFAULT_FAVORITES_SORT, FAVORITES_SORT_OPTIONS, type FavoritesSort } from "@/shared/favorites/favorites-sort";
import { colors, fontSize, spacing } from "@/theme";

// ================================================================================================
// Volt Tracker sekmesi (web: app/(dashboard)/volt-tracker/page.tsx). v1.0'da sadece oyun hataları: puzzle ve
// açılış bölümleri (ve onları seçen görünüm filtresi) yok. Arama ve sıralama web'deki gibi.
// Karta dokununca o hata analiz ekranında açılır (web'deki /game-analysis/{gameId}?mistakeId=).
// ================================================================================================
export function VoltTrackerScreen() {
  const router = useRouter();
  const tracker = useVoltTracker();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<FavoritesSort>(DEFAULT_FAVORITES_SORT);

  const mistakes = useMemo(
    () => tracker.favorites.filter((favorite) => favorite.gameAnalysisMistake != null),
    [tracker.favorites],
  );
  const visible = useMemo(
    () => getSortedFavorites(getSearchFilteredFavorites(mistakes, query.trim()), sort),
    [mistakes, query, sort],
  );

  const openFavorite = useCallback(
    (favorite: VoltTrackerFavorite) => {
      const mistake = favorite.gameAnalysisMistake;
      if (!mistake) return;
      router.push({
        pathname: "/game-analysis/[gameId]",
        params: { gameId: mistake.gameId, mistakeId: mistake.id, from: "tracker" },
      });
    },
    [router],
  );

  const header = (
    <View style={styles.header}>
      <PageHeader
        title="Volt Tracker"
        description="Track mistakes from your Chess.com and Lichess games, and use Volt scores to see how accuracy, speed, streaks, and repeat practice build lasting chess memory."
      />
      {mistakes.length > 0 ? (
        <>
          <View style={styles.search}>
            <SearchIcon size={16} color={colors.mutedForeground} style={styles.searchIcon} />
            <Input
              value={query}
              onChangeText={setQuery}
              placeholder="Search"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="search"
              accessibilityLabel="Search Volt Tracker"
              style={styles.searchInput}
            />
          </View>
          <SegmentedControl
            options={FAVORITES_SORT_OPTIONS.map((option) => ({ value: option.value, label: option.label }))}
            value={sort}
            onChange={setSort}
          />
        </>
      ) : null}
      {tracker.status === "ready" && tracker.error ? <Message tone="error">{tracker.error}</Message> : null}
      {visible.length > 0 ? <Text style={styles.sectionTitle}>Chess.com / Lichess Mistakes</Text> : null}
    </View>
  );

  const empty =
    tracker.status === "loading" ? (
      <ActivityIndicator style={styles.loading} color={colors.primary} size="large" />
    ) : tracker.status === "error" ? (
      <EmptyState
        icon={<CircleAlertIcon size={40} color={colors.destructive} />}
        message={tracker.error ?? "Could not load Volt Tracker."}
        action={<Button label="Try again" onPress={() => void tracker.retry()} fullWidth />}
      />
    ) : mistakes.length > 0 ? (
      <EmptyState
        icon={<CircleAlertIcon size={40} color={colors.destructive} />}
        message={`No game review questions match "${query.trim()}".`}
      />
    ) : (
      <EmptyState
        icon={<StarIcon size={40} color={colors.primary} />}
        title="Volt Tracker is empty"
        message="Add mistakes from the games you analyze to Volt Tracker with the star button, then practice them here."
        action={<Button label="Analyze a game" onPress={() => router.navigate("/")} fullWidth />}
      />
    );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <FlatList
        data={visible}
        keyExtractor={(favorite) => favorite.id}
        renderItem={({ item }) => (
          <MistakeFavoriteCard
            favorite={item}
            onPress={openFavorite}
            onRemoved={tracker.remove}
            onMessage={toast.show}
          />
        )}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        ItemSeparatorComponent={Separator}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={
          <RefreshControl
            refreshing={tracker.refreshing}
            onRefresh={() => void tracker.refresh()}
            tintColor={colors.primary}
          />
        }
        contentContainerStyle={styles.content}
      />
      {toast.element}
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
  },
  header: { gap: spacing[4], marginBottom: spacing[4] },
  search: { justifyContent: "center" },
  searchIcon: { position: "absolute", left: 14, zIndex: 1 },
  searchInput: { paddingLeft: 38 },
  sectionTitle: { fontSize: fontSize.lg, fontWeight: "700" },
  loading: { marginTop: spacing[10] },
  separator: { height: spacing[4] },
});
