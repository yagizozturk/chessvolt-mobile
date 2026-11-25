import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";

import { getErrorMessage } from "@/api/api-error";
import { fetchVoltTracker } from "@/api/endpoints/favorites";
import type { VoltTrackerFavorite } from "@/api/types/volt-tracker";

type VoltTrackerState = {
  favorites: VoltTrackerFavorite[];
  status: "loading" | "ready" | "error";
  error: string | null;
  refreshing: boolean;
};

// ================================================================================================
// GET /http/volt-tracker?type=mistake. Sekmeye her dönüşte yeniden okunur: pratikten sonra Volt skoru ve
// favoriden çıkarılan hatalar güncel olsun. Kartta favoriden çıkarılan hata listeden hemen düşer.
// ================================================================================================
export function useVoltTracker() {
  const [state, setState] = useState<VoltTrackerState>({
    favorites: [],
    status: "loading",
    error: null,
    refreshing: false,
  });
  const requestRef = useRef(0);

  const load = useCallback(async (mode: "focus" | "refresh") => {
    const request = ++requestRef.current;
    if (mode === "refresh") setState((current) => ({ ...current, refreshing: true }));
    try {
      const favorites = await fetchVoltTracker("mistake");
      if (request !== requestRef.current) return;
      setState({ favorites, status: "ready", error: null, refreshing: false });
    } catch (error) {
      if (request !== requestRef.current) return;
      setState((current) => ({
        ...current,
        // Liste zaten varsa onu göstermeye devam et; hata üstte görünür.
        status: current.status === "ready" ? "ready" : "error",
        error: getErrorMessage(error),
        refreshing: false,
      }));
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load("focus");
    }, [load]),
  );

  const remove = useCallback((favoriteId: string) => {
    setState((current) => ({
      ...current,
      favorites: current.favorites.filter((favorite) => favorite.id !== favoriteId),
    }));
  }, []);

  return { ...state, refresh: () => load("refresh"), retry: () => load("focus"), remove };
}
