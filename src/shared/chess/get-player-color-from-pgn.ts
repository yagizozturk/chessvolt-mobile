// Kaynak: chessvolt.com/lib/chess/getPlayerColorFromPgn.ts
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.
export function getPlayerColorFromPgn(pgn: string, username: string): "w" | "b" | null {
  const focus = username.trim().toLowerCase();
  if (!focus) return null;

  const white = pgn
    .match(/\[White\s+"([^"]*)"\]/i)?.[1]
    ?.trim()
    .toLowerCase();
  const black = pgn
    .match(/\[Black\s+"([^"]*)"\]/i)?.[1]
    ?.trim()
    .toLowerCase();

  if (white === focus) return "w";
  if (black === focus) return "b";
  return null;
}
