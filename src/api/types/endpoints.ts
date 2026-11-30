// Kaynak: chessvolt.com/docs/mobile-api.md (request body ve yanıt "data" tipleri; route handler'lar app/http/**)
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
import type { GameAnalysisResponseData } from "@/api/types/game-analysis-response-data";
import type { LichessGame } from "@/api/types/lichess-game";
import type { PlatformGame } from "@/api/types/platform-game";
import type { PuzzleAttemptStatus } from "@/api/types/puzzle-attempt-status";
import type { UserFavorite } from "@/api/types/user-favorite";
import type { UserProfileData } from "@/api/types/user-profile";
import type { VoltScoreResult } from "@/api/types/volt.types";

// PATCH /http/profile/username
export type UpdateUsernameBody = {
  username: string; // trimmed; 1–50 characters after trimming
};
export type UpdateUsernameData = { username: string };

// PATCH /http/profile/platform-usernames
export type UpdatePlatformUsernamesBody = {
  chesscomUsername: string | null; // trimmed; "" or null unlinks; max 50 characters
  lichessUsername: string | null; // trimmed; "" or null unlinks; max 50 characters
};
export type UpdatePlatformUsernamesData = { chesscomUsername: string | null; lichessUsername: string | null };

// POST /http/onboarding/complete
export type CompleteOnboardingBody = {
  chesscomUsername?: string | null; // omit, null or "" to skip
  lichessUsername?: string | null;
};
export type CompleteOnboardingData = {
  onboardingCompleted: true;
  profile: UserProfileData | null; // the updated profile (null only if reading it back failed)
};

// DELETE /http/account
export type DeleteAccountBody = {
  // Required when the account has an Apple identity, ignored otherwise.
  // From AppleAuthentication.signInAsync() right before this call; single-use, valid for 5 minutes.
  appleAuthorizationCode?: string | null; // at most 1000 characters
};
export type DeleteAccountData = { deleted: true };

// GET /http/game-analysis/analyzed?gameIds=
export type AnalyzedGamesQuery = {
  gameIds: string; // comma-separated Chess.com uuids and/or Lichess ids; 1–50 ids, each at most 100 characters
};
export type AnalyzedGamesData = Record<string, boolean>; // one key per requested id: true when it has an analysis

// GET /http/game-analysis/chesscom-games?username=&offset=
export type ChessComGamesQuery = {
  username: string; // required
  offset?: number; // integer 0–500, default 0; use 10, 20, … for the next pages
};
export type ChessComGamesData = { games: PlatformGame[]; hasMore: boolean };

// GET /http/game-analysis/lichess-games?username=
export type LichessGamesData = { games: LichessGame[]; hasMore: boolean };

// POST /http/game-analysis/analyze-game/stockfish
export type SaveLocalAnalysisBody = {
  gameId: string; // Chess.com uuid or Lichess id, at most 100 characters
  pgn: string; // full PGN of the game, at most 100 000 characters and 1 000 half-moves
  analysis: GameAnalysisResponseData;
  username?: string; // the player's name in this PGN, at most 50 characters; without it no mistakes are created
};

// POST /http/favorites/toggle
export type ToggleFavoriteBody =
  | { gameAnalysisMistakeId: string } // GameAnalysisMistake.id (questions[i].id)
  | { puzzleId: string }
  | { openingVariantId: string };
export type ToggleFavoriteData = {
  favorited: boolean; // true = now in Volt Tracker
  favorite: UserFavorite | null; // the created row; null after removal
};

// POST /http/move-sequence/{sequenceId}/attempt
export type StartAttemptBody = { status: "started" };
export type UpdateAttemptBody = {
  attemptId: string;
  status: PuzzleAttemptStatus; // the last three finish the attempt
  durationMs?: number | null; // integer ≥ 0, at most one day
  correctMoveCount?: number; // integers ≥ 0, at most 10 000
  wrongMoveCount?: number;
  hintCount?: number;
  maxCorrectStreak?: number;
  // Only with status "completed": returns the Volt score after this attempt.
  // Use volt.totalMoveCount and volt.rating from GET /http/volt-tracker.
  voltScore?: { totalMoveCount: number; rating: number };
};
export type StartAttemptData = { success: true; attemptId: string };
export type UpdateAttemptData = {
  success: true;
  attemptId: string;
  status: PuzzleAttemptStatus;
  ratingDelta: number | null; // -5, +5, or null when this save did not change the rating
  currentRating: number | null; // the profile's rating after the save
  voltScore?: VoltScoreResult | null; // only for "completed"; null when voltScore was not sent
};

// POST /http/user-sequence-attempt/{attemptId}/event
export type AttemptEventBody = {
  eventType: "start" | "move" | "hint" | "complete" | "fail" | "abandon";
  moveUci?: string | null; // for "move": the move played, in UCI (e2e4, e7e8q)
  expectedUci?: string | null; // the correct move at that point, in UCI
  isCorrect?: boolean | null; // for "move"
  hintLevel?: 1 | 2 | null; // for "hint"
  timeFromStartMs?: number | null; // integer ≥ 0, at most one day
};
export type AttemptEventData = { success: true; eventId: string };
