// Kaynak: chessvolt.com/features/user-favorites/types/volt-tracker.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
import type { MoveSequence } from "@/api/types/move-sequence";
import type { UserFavoriteWithDetails } from "@/api/types/user-favorite";
import type { SequenceAttemptStats } from "@/api/types/user-sequence-attempt";
import type { VoltScoreResult } from "@/api/types/volt.types";

export type VoltTrackerFavoriteType = "mistake" | "puzzle" | "opening";

export type VoltTrackerVolt = {
  /** Sequence the attempts are recorded against. */
  sequenceId: string;
  /** Moves the player has to find; the attempt route needs it as voltScore.totalMoveCount. */
  totalMoveCount: number;
  /** Rating used for the timing score; the attempt route needs it as voltScore.rating. */
  rating: number;
  score: VoltScoreResult;
  /** Latest attempt of any status; null when the sequence was never attempted. */
  latestAttempt: SequenceAttemptStats | null;
};

export type VoltTrackerFavorite = UserFavoriteWithDetails & {
  type: VoltTrackerFavoriteType;
  /** The sequence that is practiced and scored (puzzle / opening variant / mistake sequence). */
  moveSequence: MoveSequence | null;
  /** null when the favorite has no move sequence to score. */
  volt: VoltTrackerVolt | null;
};
