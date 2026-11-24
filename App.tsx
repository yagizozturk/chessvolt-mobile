import { Chess } from "chess.js";
import { useRef, useState } from "react";
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import type { ChessboardRef, MoveResult } from "react-native-chessboard";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

import { VoltBoard } from "./src/components/VoltBoard";
import { historyText, snapshot } from "./src/game";

function Button({ label, onPress, disabled = false }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, disabled && styles.disabled, pressed && styles.pressed]}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

function GameScreen() {
  const gameRef = useRef<Chess | null>(null);
  if (!gameRef.current) gameRef.current = new Chess();
  const game = gameRef.current;
  const board = useRef<ChessboardRef>(null);
  const [state, setState] = useState(() => snapshot(game));
  const [flipped, setFlipped] = useState(false);
  const [message, setMessage] = useState("Taşa dokun veya taşı sürükleyerek hamle yap.");
  const [showNotation, setShowNotation] = useState(false);
  const { width } = useWindowDimensions();
  const boardSize = Math.floor(Math.min(width - 40, 480) / 8) * 8;

  function publish() {
    setState(snapshot(game));
  }

  function onMove({ move }: MoveResult) {
    try {
      // Canonical history belongs to our controller, not to the board package.
      game.move({ from: move.from, to: move.to, promotion: move.promotion });
      publish();
      setMessage(`Son hamle: ${move.san}`);
    } catch {
      board.current?.resetBoard(game.fen());
      setMessage("Tahta oyun konumuyla yeniden eşitlendi.");
    }
  }

  function undo() {
    if (!board.current) return;
    const undone = game.undo();
    if (!undone) return;
    // Package 0.2.0 undo reloads FEN and loses its internal history.
    // Always undo in our persistent Chess instance, then repaint the board.
    board.current.resetBoard(game.fen());
    publish();
    setMessage(`${undone.san} geri alındı.`);
  }

  function reset() {
    if (!board.current) return;
    game.reset();
    board.current.resetBoard(game.fen());
    publish();
    setMessage("Yeni oyun hazır.");
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>
              CHESS<Text style={styles.brandAccent}>VOLT</Text>
            </Text>
            <Text style={styles.subtitle}>Mobil oyun alanı</Text>
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>PROTOTİP 01</Text>
          </View>
        </View>
        <View style={styles.titleRow}>
          <Text style={styles.title}>Sıra sende.</Text>
          <Text style={styles.caption}>SERBEST OYUN</Text>
        </View>
        <View style={styles.player}>
          <View style={[styles.dot, flipped ? styles.whiteDot : styles.blackDot]} />
          <Text style={styles.playerText}>{flipped ? "Beyaz taşlar" : "Siyah taşlar"}</Text>
          <Text style={styles.playerHint}>Aynı cihazda iki oyuncu</Text>
        </View>
        <View style={styles.boardFrame}>
          <VoltBoard ref={board} size={boardSize} flipped={flipped} enabled={!state.gameOver} onMove={onMove} />
        </View>
        <View style={styles.player}>
          <View style={[styles.dot, flipped ? styles.blackDot : styles.whiteDot]} />
          <Text style={styles.playerText}>{flipped ? "Siyah taşlar" : "Beyaz taşlar"}</Text>
          <Text accessibilityLiveRegion="polite" style={styles.status}>
            {state.status}
          </Text>
        </View>
        <View style={styles.controls}>
          <Button label="← Geri al" onPress={undo} disabled={state.moves.length === 0} />
          <Button label="⇅ Çevir" onPress={() => setFlipped((value) => !value)} />
          <Button label="↺ Sıfırla" onPress={reset} />
        </View>
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Hamleler</Text>
            <Text style={styles.count}>{state.moves.length} yarım hamle</Text>
          </View>
          <Text selectable style={styles.moves}>
            {historyText(state.moves) || "İlk hamleni yaparak başla."}
          </Text>
        </View>
        <Text accessibilityLiveRegion="polite" style={styles.message}>
          {message}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => setShowNotation((value) => !value)}
          style={styles.detailsButton}
        >
          <Text style={styles.detailsLabel}>{showNotation ? "−" : "+"} FEN / PGN</Text>
        </Pressable>
        {showNotation && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>FEN</Text>
            <Text selectable style={styles.notation}>
              {state.fen}
            </Text>
            <Text style={styles.cardTitle}>PGN</Text>
            <Text selectable style={styles.notation}>
              {state.pgn || "Henüz hamle yok."}
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <GameScreen />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#15121D" },
  content: { padding: 20, paddingBottom: 32, width: "100%", maxWidth: 520, alignSelf: "center" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 32 },
  brand: { color: "#F7F3FF", fontSize: 20, fontWeight: "900", letterSpacing: 1 },
  brandAccent: { color: "#B799FA" },
  subtitle: { color: "#9990AB", fontSize: 12, marginTop: 5 },
  badge: { backgroundColor: "#2B233C", paddingHorizontal: 10, paddingVertical: 7, borderRadius: 8 },
  badgeText: { color: "#C7AFE9", fontSize: 9, fontWeight: "700", letterSpacing: 1 },
  titleRow: { marginBottom: 22, gap: 7 },
  title: { color: "#FFFFFF", fontSize: 32, fontWeight: "800" },
  caption: { color: "#B49BCC", fontSize: 10, fontWeight: "700", letterSpacing: 2 },
  player: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8, paddingVertical: 13 },
  dot: { height: 12, width: 12, borderRadius: 6, borderWidth: 1, borderColor: "#988BA7" },
  whiteDot: { backgroundColor: "#F0EAF8" },
  blackDot: { backgroundColor: "#38303F" },
  playerText: { color: "#E5DFF0", fontSize: 12, fontWeight: "600" },
  playerHint: { color: "#958AA5", fontSize: 10, marginLeft: "auto" },
  status: { color: "#CCB2FF", fontSize: 12, marginLeft: "auto", fontWeight: "600" },
  boardFrame: { alignSelf: "center", overflow: "hidden", borderRadius: 9 },
  controls: { flexDirection: "row", gap: 8, marginTop: 7, marginBottom: 22 },
  button: {
    flex: 1,
    minHeight: 46,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#30263F",
    borderRadius: 11,
  },
  buttonText: { color: "#ECE4F8", fontWeight: "600", fontSize: 12 },
  disabled: { opacity: 0.35 },
  pressed: { opacity: 0.7 },
  card: { backgroundColor: "#211C2C", padding: 16, borderRadius: 13, gap: 12 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cardTitle: { color: "#E3DBEF", fontSize: 13, fontWeight: "700" },
  count: { color: "#9C8FB1", fontSize: 11 },
  moves: { color: "#C4B9D5", fontSize: 14, lineHeight: 25 },
  message: { color: "#9B8EAD", fontSize: 12, marginTop: 15, lineHeight: 18 },
  detailsButton: { minHeight: 44, justifyContent: "center", alignSelf: "flex-start", marginTop: 8 },
  detailsLabel: { color: "#B79AD9", fontSize: 12 },
  notation: { color: "#BCAFCA", fontSize: 12, lineHeight: 20 },
});
