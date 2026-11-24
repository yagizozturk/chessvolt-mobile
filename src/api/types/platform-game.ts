// Kaynak: chessvolt.com/features/game-analysis/types/platform-game.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
import type { ChessComGameAccuracies } from "@/api/types/chesscom-game-accuracies";
import type { GameAnalysisSource } from "@/api/types/game-analysis-source";
import type { GamePlayer } from "@/api/types/game-player";

export type PlatformGame = {
  source: GameAnalysisSource;
  url: string;
  pgn: string;
  time_control: string;
  end_time: number;
  rated: boolean;
  fen: string;
  time_class: string;
  rules: string;
  white: GamePlayer;
  black: GamePlayer;
  accuracies?: ChessComGameAccuracies;
  tournament?: string;
  match?: string;
  uuid: string;
};
