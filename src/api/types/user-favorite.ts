// Kaynak: chessvolt.com/features/user-favorites/types/user-favorite.ts (UserFavorite, UserFavoriteWithDetails, ToggleFavoriteTarget)
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
import type { GameAnalysisMistake } from "@/api/types/game-analysis-mistake";
import type { Opening } from "@/api/types/opening";
import type { OpeningVariant } from "@/api/types/opening-variant";
import type { Puzzle } from "@/api/types/puzzle";

export type UserFavorite = {
  id: string;
  userId: string;
  openingVariantId: string | null;
  puzzleId: string | null;
  gameAnalysisMistakeId: string | null;
  isPinned: boolean;
  note: string | null;
  createdAt: string;
};

export type UserFavoriteWithDetails = UserFavorite & {
  openingVariant: OpeningVariant | null;
  opening: Pick<Opening, "id" | "slug" | "name"> | null;
  puzzle: Puzzle | null;
  gameAnalysisMistake: GameAnalysisMistake | null;
  positionFen: string | null;
};

export type ToggleFavoriteTarget =
  | { openingVariantId: string; puzzleId?: never; gameAnalysisMistakeId?: never }
  | { puzzleId: string; openingVariantId?: never; gameAnalysisMistakeId?: never }
  | { gameAnalysisMistakeId: string; openingVariantId?: never; puzzleId?: never };
