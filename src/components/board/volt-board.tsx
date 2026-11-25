import { Chess, type Square } from "chess.js";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { type GestureResponderEvent, Image, StyleSheet, View } from "react-native";
import Chessboard, { type ChessboardRef, type MoveResult } from "react-native-chessboard";

import {
  type BoardMark,
  type BoardMarkTone,
  MARK_COLORS,
  MARK_ICONS,
  MARK_PRIORITY,
} from "@/components/board/board-marks";

// ================================================================================================
// Uygulamanın tahtası (web: components/boards/volt-board). Paket sınırı burada: react-native-chessboard
// (Skia + Reanimated + Gesture Handler) başka bir çizici ile değişirse sadece bu dosya değişir.
//   - Yön oyuncunun rengine göre; son hamle ve seçili kare vurgusu; terfi seçimi paketin penceresiyle.
//   - Kare işaretleri (doğru/yanlış/ipucu/oynanan hamle) web'deki gibi dolgu + sağ üst köşede ikon.
//   - Hamlenin doğru olup olmadığına tahta değil ekran karar verir; yanlış hamleyi reset() geri alır.
// ================================================================================================

export type BoardMove = {
  from: Square;
  to: Square;
  promotion?: string;
  /** e2e4, e7e8q */
  uci: string;
  san: string;
  /** Hamleden önceki pozisyon. */
  fenBefore: string;
};

export type VoltBoardHandle = {
  /** Tahtayı bir pozisyona döndürür (yanlış hamleyi geri alma). */
  reset: (fen: string, lastMove?: { from: Square; to: Square } | null) => void;
};

type VoltBoardProps = {
  /** İlk pozisyon. Yeni bir pozisyon için bileşen key ile yeniden kurulur ya da reset() çağrılır. */
  fen: string;
  orientation: "white" | "black";
  size: number;
  interactive?: boolean;
  /** İlk pozisyona götüren hamle (vurgulanır). */
  lastMove?: { from: Square; to: Square } | null;
  marks?: BoardMark[];
  onMove?: (move: BoardMove) => void;
};

const BOARD_COLORS = {
  black: "#71618C",
  white: "#E8E0EF",
  lastMoveHighlight: "rgba(231, 190, 72, 0.48)",
  checkmateHighlight: "#EF646C",
  promotionPieceButton: "#AA89EE",
};

const FILES = "abcdefgh";

function squareAt(x: number, y: number, size: number, orientation: "white" | "black"): Square | null {
  const squareSize = size / 8;
  const column = Math.floor(x / squareSize);
  const row = Math.floor(y / squareSize);
  if (column < 0 || column > 7 || row < 0 || row > 7) return null;
  const file = orientation === "white" ? column : 7 - column;
  const rank = orientation === "white" ? 8 - row : row + 1;
  return `${FILES[file]}${rank}` as Square;
}

function squareOrigin(square: Square, size: number, orientation: "white" | "black") {
  const squareSize = size / 8;
  const file = FILES.indexOf(square[0]);
  const rank = Number(square[1]);
  const column = orientation === "white" ? file : 7 - file;
  const row = orientation === "white" ? 8 - rank : rank - 1;
  return { x: column * squareSize, y: row * squareSize };
}

function pieceColorAt(fen: string, square: Square): "w" | "b" | null {
  try {
    return new Chess(fen).get(square)?.color ?? null;
  } catch {
    return null;
  }
}

function turnOf(fen: string): "w" | "b" {
  return fen.split(" ")[1] === "b" ? "b" : "w";
}

const ALL_SQUARES: Square[] = Array.from(
  { length: 64 },
  (_, index) => `${FILES[index % 8]}${Math.floor(index / 8) + 1}` as Square,
);

export const VoltBoard = forwardRef<VoltBoardHandle, VoltBoardProps>(
  ({ fen, orientation, size, interactive = false, lastMove = null, marks = [], onMove }, ref) => {
    const boardRef = useRef<ChessboardRef>(null);
    const currentFenRef = useRef(fen);
    const [selected, setSelected] = useState<Square | null>(null);

    // Kare başına tek işaret (öncelik sırasına göre); seçili kare en düşük öncelikte.
    const toneBySquare = useMemo(() => {
      const all: BoardMark[] = selected ? [...marks, { square: selected, tone: "selected" }] : marks;
      const result = new Map<Square, BoardMark>();
      for (const tone of MARK_PRIORITY) {
        for (const mark of all) {
          if (mark.tone === tone && !result.has(mark.square)) result.set(mark.square, mark);
        }
      }
      return result;
    }, [marks, selected]);

    const applyMarks = useCallback(() => {
      const board = boardRef.current;
      if (!board) return;
      for (const square of ALL_SQUARES) {
        const tone: BoardMarkTone | undefined = toneBySquare.get(square)?.tone;
        board.highlight({ square, color: tone ? MARK_COLORS[tone] : "transparent" });
      }
    }, [toneBySquare]);

    useEffect(() => {
      applyMarks();
    }, [applyMarks]);

    // İlk pozisyonun son hamlesi: paket bunu sadece resetBoard ile kabul eder (resetBoard işaretleri de siler).
    useEffect(() => {
      if (!lastMove) return;
      boardRef.current?.resetBoard(fen, { lastMove });
      applyMarks();
      // Sadece ilk kurulumda; sonraki pozisyonlar reset() ile gelir.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        reset(nextFen, nextLastMove = null) {
          currentFenRef.current = nextFen;
          setSelected(null);
          boardRef.current?.resetBoard(nextFen, { lastMove: nextLastMove });
          applyMarks();
        },
      }),
      [applyMarks],
    );

    function handleTouchStart(event: GestureResponderEvent) {
      if (!interactive) return;
      const square = squareAt(event.nativeEvent.locationX, event.nativeEvent.locationY, size, orientation);
      const currentFen = currentFenRef.current;
      setSelected(square && pieceColorAt(currentFen, square) === turnOf(currentFen) ? square : null);
    }

    function handleMove({ move, state }: MoveResult) {
      const fenBefore = currentFenRef.current;
      currentFenRef.current = state.fen;
      setSelected(null);
      onMove?.({
        from: move.from,
        to: move.to,
        promotion: move.promotion,
        uci: `${move.from}${move.to}${move.promotion ?? ""}`,
        san: move.san,
        fenBefore,
      });
    }

    const iconSize = Math.round((size / 8) * 0.5);
    const icons = [...toneBySquare.values()].filter((mark) => mark.icon && MARK_ICONS[mark.tone]);

    return (
      <View style={{ width: size, height: size }} onTouchStart={handleTouchStart}>
        <Chessboard
          ref={boardRef}
          fen={fen}
          boardSize={size}
          flipped={orientation === "black"}
          gestureEnabled={interactive}
          withLetters={false}
          withNumbers={false}
          onMove={handleMove}
          colors={BOARD_COLORS}
        />
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {icons.map((mark) => {
            const origin = squareOrigin(mark.square, size, orientation);
            return (
              <Image
                key={`${mark.square}-${mark.tone}`}
                source={MARK_ICONS[mark.tone]}
                style={[
                  styles.icon,
                  {
                    width: iconSize,
                    height: iconSize,
                    left: origin.x + size / 8 - iconSize * 0.7,
                    top: origin.y - iconSize * 0.3,
                  },
                ]}
              />
            );
          })}
        </View>
      </View>
    );
  },
);
VoltBoard.displayName = "VoltBoard";

const styles = StyleSheet.create({
  icon: { position: "absolute" },
});
