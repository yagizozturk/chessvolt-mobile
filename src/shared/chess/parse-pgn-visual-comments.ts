// Kaynak: chessvolt.com/lib/chess/parse-pgn-visual-comments.ts (sadece normalizeLichessPgnComments)
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.

export function normalizeLichessPgnComments(pgn: string): string {
  return pgn.replace(/\}\s*\{/g, " ");
}
