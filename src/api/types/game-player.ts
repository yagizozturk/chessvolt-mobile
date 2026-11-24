// Kaynak: chessvolt.com/features/game-analysis/types/game-player.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.

export type GamePlayer = {
  username: string;
  rating: number | null;
  result: string;
};
