// Kaynak: chessvolt.com/features/openings/types/opening.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.

export type Opening = {
  id: string;
  name: string;
  slug: string | null;
  description: string | null;
  type: string | null;
  displayFen: string;
  coverImageUrl: string | null;
  coverImageColor: string | null;
  createdAt: string;
};
