import { Chess, type Move } from "chess.js";

export function snapshot(game: Chess) {
  const side = game.turn() === "w" ? "Beyaz" : "Siyah";
  const status = game.isCheckmate()
    ? `Mat · ${game.turn() === "w" ? "Siyah" : "Beyaz"} kazandı`
    : game.isStalemate()
      ? "Berabere · Pat"
      : game.isThreefoldRepetition()
        ? "Berabere · Üç tekrar"
        : game.isDraw()
          ? "Berabere"
          : `${side} oynar${game.isCheck() ? " · Şah!" : ""}`;
  return {
    fen: game.fen(),
    pgn: game.pgn(),
    moves: game.history({ verbose: true }),
    status,
    gameOver: game.isGameOver(),
  };
}

export function historyText(moves: readonly Move[]) {
  return moves
    .map((move, index) => {
      const prefix = move.color === "w" ? `${Math.floor(index / 2) + 1}. ` : "";
      return `${prefix}${move.san}`;
    })
    .join("  ");
}
