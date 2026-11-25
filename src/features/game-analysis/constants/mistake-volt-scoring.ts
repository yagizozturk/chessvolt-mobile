import type { VoltScoring } from "@/features/game-analysis/services/mistake-attempt-session";
import { DEFAULT_PUZZLE_RATING } from "@/shared/constants/puzzle-rating";

// ================================================================================================
// Hata denemesinin voltScore değerleri. Web: features/user-favorites/services/volt-tracker.service.ts →
// getVoltContext: hata sekanslarının kendi rating'i yok, puzzle varsayılanı (1600) kullanılır; totalMoveCount
// sekanstaki oyuncu hamlesi sayısıdır, hatalarda her zaman 1. GET /http/volt-tracker'daki volt.totalMoveCount ve
// volt.rating ile aynı değerler (mobile-api.md → VoltTrackerVolt).
// ================================================================================================
export const MISTAKE_VOLT_SCORING: VoltScoring = { totalMoveCount: 1, rating: DEFAULT_PUZZLE_RATING };
