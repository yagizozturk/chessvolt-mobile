import { Chess } from "chess.js";
import { memo, useMemo } from "react";
import { Image, type ImageSourcePropType, StyleSheet, View } from "react-native";

// ================================================================================================
// Etkileşimsiz küçük tahta (web: components/boards/display-board). Listelerde çok sayıda olduğu için
// Skia yerine düz View + taş görselleri; taşlar ana tahtayla aynı (react-native-chessboard'un PNG'leri).
// ================================================================================================

const PIECES: Record<string, ImageSourcePropType> = {
  wp: require("react-native-chessboard/src/assets/wp.png"),
  wn: require("react-native-chessboard/src/assets/wn.png"),
  wb: require("react-native-chessboard/src/assets/wb.png"),
  wr: require("react-native-chessboard/src/assets/wr.png"),
  wq: require("react-native-chessboard/src/assets/wq.png"),
  wk: require("react-native-chessboard/src/assets/wk.png"),
  bp: require("react-native-chessboard/src/assets/bp.png"),
  bn: require("react-native-chessboard/src/assets/bn.png"),
  bb: require("react-native-chessboard/src/assets/bb.png"),
  br: require("react-native-chessboard/src/assets/br.png"),
  bq: require("react-native-chessboard/src/assets/bq.png"),
  bk: require("react-native-chessboard/src/assets/bk.png"),
};

const LIGHT = "#E8E0EF";
const DARK = "#71618C";

function boardRows(fen: string, orientation: "white" | "black") {
  let board: ReturnType<Chess["board"]>;
  try {
    board = new Chess(fen).board();
  } catch {
    board = new Chess().board();
  }
  const rows = board.map((row, rowIndex) =>
    row.map((piece, column) => ({
      key: `${rowIndex}-${column}`,
      dark: (rowIndex + column) % 2 === 1,
      piece: piece ? `${piece.color}${piece.type}` : null,
    })),
  );
  return orientation === "white" ? rows : rows.reverse().map((row) => row.reverse());
}

export const MiniBoard = memo(function MiniBoard({
  fen,
  size,
  orientation = "white",
}: {
  fen: string;
  size: number;
  orientation?: "white" | "black";
}) {
  const rows = useMemo(() => boardRows(fen, orientation), [fen, orientation]);
  const square = size / 8;

  return (
    <View
      style={[styles.board, { width: size, height: size }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {rows.map((row, index) => (
        <View key={index} style={styles.row}>
          {row.map((cell) => (
            <View key={cell.key} style={{ width: square, height: square, backgroundColor: cell.dark ? DARK : LIGHT }}>
              {cell.piece ? <Image source={PIECES[cell.piece]} style={{ width: square, height: square }} /> : null}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  board: { borderRadius: 4, overflow: "hidden" },
  row: { flexDirection: "row" },
});
