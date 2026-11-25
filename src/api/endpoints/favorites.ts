import { api } from "@/api/client";
import type { ToggleFavoriteBody, ToggleFavoriteData } from "@/api/types/endpoints";
import type { VoltTrackerFavorite, VoltTrackerFavoriteType } from "@/api/types/volt-tracker";

// POST /http/favorites/toggle: Volt Tracker'a ekler ya da zaten varsa çıkarır.
export function toggleFavorite(body: ToggleFavoriteBody): Promise<ToggleFavoriteData> {
  return api.post<ToggleFavoriteData>("/http/favorites/toggle", body);
}

// GET /http/volt-tracker?type=: Volt Tracker öğeleri ve Volt skorları (sunucu hesaplar), en eskisi önce.
export function fetchVoltTracker(type?: VoltTrackerFavoriteType): Promise<VoltTrackerFavorite[]> {
  return api.get<VoltTrackerFavorite[]>(type ? `/http/volt-tracker?type=${type}` : "/http/volt-tracker");
}
