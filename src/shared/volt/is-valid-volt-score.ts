// Kaynak: chessvolt.com/components/calculator/volt-calculator/is-valid-volt-score.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
import type { VoltScoreResult } from "@/api/types/volt.types";

export function isValidVoltScore(voltScore: VoltScoreResult | null | undefined): voltScore is VoltScoreResult {
  return voltScore != null && voltScore.volt > 0;
}
