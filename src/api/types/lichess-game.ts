// Kaynak: chessvolt.com/lib/lichess/types.ts (LichessGamePlayer, LichessGame)
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.

export type LichessGamePlayer = {
  user?: {
    name?: string;
    id?: string;
  };
  rating?: number;
  ratingDiff?: number;
  aiLevel?: number;
};

export type LichessGame = {
  id: string;
  rated: boolean;
  variant?: string;
  speed?: string;
  perf?: string;
  createdAt?: number;
  lastMoveAt?: number;
  status?: string;
  winner?: "white" | "black";
  players?: {
    white?: LichessGamePlayer;
    black?: LichessGamePlayer;
  };
  pgn?: string;
};
