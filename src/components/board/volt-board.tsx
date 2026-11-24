import { forwardRef } from "react";
import Chessboard, { type ChessboardRef, type MoveResult } from "react-native-chessboard";

// Keep the package boundary here so another renderer can replace it later.
export const VoltBoard = forwardRef<
  ChessboardRef,
  {
    size: number;
    flipped: boolean;
    enabled: boolean;
    onMove: (result: MoveResult) => void;
  }
>(({ size, flipped, enabled, onMove }, ref) => (
  <Chessboard
    ref={ref}
    boardSize={size}
    flipped={flipped}
    gestureEnabled={enabled}
    onMove={onMove}
    colors={{
      black: "#71618C",
      white: "#E8E0EF",
      lastMoveHighlight: "rgba(231, 190, 72, 0.48)",
      checkmateHighlight: "#EF646C",
      promotionPieceButton: "#AA89EE",
    }}
  />
));
VoltBoard.displayName = "VoltBoard";
