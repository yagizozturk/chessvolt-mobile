import { act, create } from "react-test-renderer";

import { fetchAnalyzedGames } from "@/api/endpoints/game-analysis";
import type { PlatformGame } from "@/api/types/platform-game";
import { useAnalyzedStatus } from "@/features/game-analysis/hooks/use-analyzed-status";
import { usePlatformGamesStore } from "@/features/game-analysis/store/platform-games-store";

jest.mock("@/api/endpoints/game-analysis", () => ({
  MAX_ANALYZED_GAME_IDS: 50,
  fetchAnalyzedGames: jest.fn(),
}));

const mockFetch = jest.mocked(fetchAnalyzedGames);

function Probe({ games }: { games: PlatformGame[] }) {
  useAnalyzedStatus(games);
  return null;
}

const gamesWithIds = (count: number) => Array.from({ length: count }, (_, i) => ({ uuid: `g${i}` }) as PlatformGame);

beforeEach(() => {
  jest.resetAllMocks();
  usePlatformGamesStore.getState().reset();
  mockFetch.mockImplementation(async (ids) => Object.fromEntries(ids.map((id) => [id, id === "g1"])));
});

it("asks for the whole list in one request and stores the marks", async () => {
  await act(async () => {
    create(<Probe games={gamesWithIds(10)} />);
  });
  expect(mockFetch).toHaveBeenCalledTimes(1);
  expect(mockFetch.mock.calls[0][0]).toHaveLength(10);
  const { analyzedById } = usePlatformGamesStore.getState();
  expect(analyzedById.g1).toBe(true);
  expect(analyzedById.g0).toBe(false);
});

it("splits lists longer than 50 ids", async () => {
  await act(async () => {
    create(<Probe games={gamesWithIds(60)} />);
  });
  expect(mockFetch.mock.calls.map(([ids]) => ids.length)).toEqual([50, 10]);
  expect(Object.keys(usePlatformGamesStore.getState().analyzedById)).toHaveLength(60);
});

it("sends nothing for an empty list", async () => {
  await act(async () => {
    create(<Probe games={[]} />);
  });
  expect(mockFetch).not.toHaveBeenCalled();
});
