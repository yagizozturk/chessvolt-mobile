import { useCallback, useEffect, useRef, useState } from "react";

import { fetchChessComGames, fetchLichessGames } from "@/api/endpoints/game-analysis";
import type { PlatformGame } from "@/api/types/platform-game";
import { getGameListErrorMessage } from "@/features/game-analysis/services/game-list-error";
import { usePlatformGamesStore } from "@/features/game-analysis/store/platform-games-store";
import { mapLichessGame } from "@/shared/game-analysis/map-lichess-game";

export type GameSource = "chesscom" | "lichess";

type GameListState = {
  games: PlatformGame[];
  hasMore: boolean;
  status: "idle" | "loading" | "ready" | "error";
  error: string | null;
  refreshing: boolean;
  loadingMore: boolean;
  loadMoreError: string | null;
};

const INITIAL: GameListState = {
  games: [],
  hasMore: false,
  status: "idle",
  error: null,
  refreshing: false,
  loadingMore: false,
  loadMoreError: null,
};

async function fetchPage(source: GameSource, username: string, offset: number) {
  if (source === "chesscom") return fetchChessComGames(username, offset);
  // Lichess: sayfalama yok; web'deki gibi PGN'siz ve standart olmayan oyunlar atlanır.
  const page = await fetchLichessGames(username);
  return {
    games: page.games.flatMap((game) => {
      const mapped = mapLichessGame(game);
      return mapped ? [mapped] : [];
    }),
    hasMore: false,
  };
}

/**
 * Bir platformun son oyunları (web: app/(dashboard)/game-analysis/page.tsx). Chess.com 10'ar 10'ar sayfalanır
 * ("Load more" offset = ekrandaki oyun sayısı); Lichess son 10 oyun. Yüklenen oyunlar analiz ekranı için saklanır.
 */
export function useGameList(source: GameSource, username: string | null) {
  const [state, setState] = useState<GameListState>(INITIAL);
  const requestRef = useRef(0);
  const rememberGames = usePlatformGamesStore((store) => store.rememberGames);

  const load = useCallback(
    async (mode: "initial" | "refresh") => {
      if (!username) return;
      const request = ++requestRef.current;
      setState((current) =>
        mode === "refresh"
          ? { ...current, refreshing: true, error: null, loadMoreError: null }
          : { ...INITIAL, status: "loading" },
      );
      try {
        const page = await fetchPage(source, username, 0);
        if (request !== requestRef.current) return;
        rememberGames(page.games);
        setState({ ...INITIAL, games: page.games, hasMore: page.hasMore, status: "ready" });
      } catch (error) {
        if (request !== requestRef.current) return;
        const message = getGameListErrorMessage(error, source, username);
        setState((current) => ({
          ...current,
          status: mode === "refresh" && current.games.length > 0 ? "ready" : "error",
          error: message,
          refreshing: false,
        }));
      }
    },
    [rememberGames, source, username],
  );

  const loadMore = useCallback(async () => {
    if (!username || !state.hasMore || state.loadingMore || state.refreshing) return;
    const request = requestRef.current;
    const loaded = state.games;
    setState((current) => ({ ...current, loadingMore: true, loadMoreError: null }));
    try {
      const page = await fetchPage(source, username, loaded.length);
      if (request !== requestRef.current) return;
      const seen = new Set(loaded.map((game) => game.uuid));
      const fresh = page.games.filter((game) => !seen.has(game.uuid));
      rememberGames(fresh);
      setState((current) => ({
        ...current,
        games: [...current.games, ...fresh],
        hasMore: page.hasMore,
        loadingMore: false,
      }));
    } catch (error) {
      if (request !== requestRef.current) return;
      setState((current) => ({
        ...current,
        loadingMore: false,
        loadMoreError: getGameListErrorMessage(error, source, username),
      }));
    }
  }, [rememberGames, source, state.games, state.hasMore, state.loadingMore, state.refreshing, username]);

  useEffect(() => {
    if (username) void load("initial");
    else setState(INITIAL);
  }, [load, username]);

  return {
    ...state,
    reload: () => load("initial"),
    refresh: () => load("refresh"),
    loadMore,
  };
}
