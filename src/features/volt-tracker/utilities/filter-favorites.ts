// Kaynak (uyarlama): chessvolt.com/app/(dashboard)/volt-tracker/page.tsx → getFavoriteSearchText,
// getSearchFilteredFavorites, getSortedFavorites. Aynı arama (tüm kelimeler geçmeli) ve sıralama (sabitlenenler
// önce, sonra tarih). Mobilde sadece oyun hataları listelendiği için arama metni hata alanlarından oluşur.
import type { VoltTrackerFavorite } from "@/api/types/volt-tracker";
import type { FavoritesSort } from "@/shared/favorites/favorites-sort";

function getFavoriteSearchText(favorite: VoltTrackerFavorite) {
  return [
    favorite.note,
    favorite.gameAnalysisMistake?.title,
    favorite.gameAnalysisMistake?.source,
    favorite.gameAnalysisMistake?.quality,
  ]
    .filter((value): value is string => Boolean(value))
    .join(" ")
    .toLowerCase();
}

export function getSearchFilteredFavorites(favorites: VoltTrackerFavorite[], query: string) {
  const searchTerms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (searchTerms.length === 0) return favorites;

  return favorites.filter((favorite) => {
    const searchText = getFavoriteSearchText(favorite);
    return searchTerms.every((term) => searchText.includes(term));
  });
}

export function getSortedFavorites(favorites: VoltTrackerFavorite[], sort: FavoritesSort) {
  return [...favorites].sort((a, b) => {
    const pinnedOrder = Number(b.isPinned) - Number(a.isPinned);
    if (pinnedOrder !== 0) return pinnedOrder;

    const dateOrder = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();

    return sort === "newest-first" ? -dateOrder : dateOrder;
  });
}
