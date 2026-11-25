// Kaynak: chessvolt.com/lib/chess/getTurnLabel.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
import { getOrientationFromFen } from "@/shared/chess/get-orientation-from-fen";

export function getTurnLabel(fen?: string): string {
  const orientation = getOrientationFromFen(fen);
  return orientation === "black" ? "Black to Play" : "White to Play";
}
