// Kaynak: chessvolt.com/lib/shared/types/engine-info.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
export type EngineInfo = {
  depth?: number;
  scoreCp?: number; // centipawn
  scorePawns?: number; // piyon cinsinden
  mateIn?: number;
  pv?: string[];
  bestmove?: string;
  multipv?: number;
};
