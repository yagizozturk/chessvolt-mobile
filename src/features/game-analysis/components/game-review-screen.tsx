import { useRouter } from "expo-router";
import ChevronLeftIcon from "lucide-react-native/icons/chevron-left";
import EyeIcon from "lucide-react-native/icons/eye";
import TrophyIcon from "lucide-react-native/icons/trophy";
import ZapIcon from "lucide-react-native/icons/zap";
import { type ReactNode, useMemo, useRef } from "react";
import { ActivityIndicator, Image, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import type { GameAnalysisWithMistakes } from "@/api/types/game-analysis-with-mistakes";
import type { PlatformGame } from "@/api/types/platform-game";
import { useBoardFeedback } from "@/components/board/use-board-feedback";
import { useBoardSize } from "@/components/board/use-board-size";
import { VoltBoard, type VoltBoardHandle } from "@/components/board/volt-board";
import { SolveSuccessDialog } from "@/components/solve-success-dialog/solve-success-dialog";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Message } from "@/components/ui/message";
import { Text } from "@/components/ui/text";
import { useToast } from "@/components/ui/toast";
import { VoltCoach } from "@/components/volt-coach/volt-coach";
import { FavoriteButton } from "@/features/favorites/components/favorite-button";
import { AnalysisProgress } from "@/features/game-analysis/components/analysis-progress";
import { BoardPlayerName } from "@/features/game-analysis/components/board-player-name";
import { MistakeStepper } from "@/features/game-analysis/components/mistake-stepper";
import { type GameReviewPhase, useGameReview } from "@/features/game-analysis/hooks/use-game-review";
import { useMistakeSolver } from "@/features/game-analysis/hooks/use-mistake-solver";
import { usePlatformGamesStore } from "@/features/game-analysis/store/platform-games-store";
import { useProfileStore } from "@/features/profile/store/profile-store";
import { getMovesFromPgn } from "@/shared/chess/get-moves-from-pgn";
import { getPlayerColorFromPgn } from "@/shared/chess/get-player-color-from-pgn";
import { SAVED_ANALYSIS_STATUS } from "@/shared/game-analysis/game-analysis-status";
import { getImportedGameDisplayFen } from "@/shared/game-analysis/get-imported-game-display-info";
import { getRatingLabel } from "@/shared/game-analysis/get-rating-label";
import { hasMissingReviewQuestions } from "@/shared/game-analysis/has-missing-review-questions";
import { colors, fontSize, radius, spacing, webColors } from "@/theme";

// ================================================================================================
// Oyun analizi ekranı (web: app/(dashboard)/game-analysis/[id] → GameAnalysisController). Üstte tahta ve
// oyuncu adları, altta koç, ilerleme, hata listesi ve düğmeler. Volt Tracker'dan açılınca mistakeId ile o hata
// seçili başlar (web'deki ?mistakeId=).
// ================================================================================================

const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

// Oyuncunun hataları analizde var ama soruları kaydedilmemişse "No mistakes" yerine gösterilir.
const MISSING_QUESTIONS_MESSAGE = "This game's mistakes were not saved. Analyze it again.";

type GameReviewScreenProps = {
  gameId: string;
  initialMistakeId: string | null;
  origin: "analysis" | "tracker";
};

function getUsername(game: PlatformGame | undefined, chesscom: string | null, lichess: string | null) {
  return (game?.source === "lichess" ? lichess : chesscom)?.trim() ?? "";
}

export function GameReviewScreen({ gameId, initialMistakeId, origin }: GameReviewScreenProps) {
  const router = useRouter();
  const game = usePlatformGamesStore((state) => state.gamesById[gameId]);
  const profile = useProfileStore((state) => state.profile);
  const username = getUsername(game, profile?.chesscomUsername ?? null, profile?.lichessUsername ?? null);
  const review = useGameReview({ gameId, game, username });
  const playerColor = game ? getPlayerColorFromPgn(game.pgn, username) : null;
  const toast = useToast();

  // Her yeni analiz (tekrar analiz dahil) çözme ekranını baştan kurar.
  const versionRef = useRef(0);
  const readyAnalysis = review.phase.type === "ready" ? review.phase.analysis : null;
  const version = useMemo(() => (readyAnalysis ? ++versionRef.current : 0), [readyAnalysis]);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/"));

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      {review.phase.type === "ready" ? (
        <MistakeReview
          key={version}
          analysis={review.phase.analysis}
          game={game}
          playerColor={playerColor}
          initialMistakeId={initialMistakeId}
          finishLabel={origin === "tracker" ? "Back to Volt Tracker" : "Back to analysis"}
          canAnalyze={review.canAnalyze}
          onAnalyze={() => void review.analyze()}
          onBack={goBack}
          onMessage={toast.show}
        />
      ) : (
        <PendingReview
          phase={review.phase}
          game={game}
          playerColor={playerColor}
          canAnalyze={review.canAnalyze}
          onAnalyze={() => void review.analyze()}
          onCancel={review.cancel}
          onRetrySave={review.retrySave}
          onRetryCheck={() => void review.retryCheck()}
          onBack={goBack}
        />
      )}
      {toast.element}
    </SafeAreaView>
  );
}

// ================================================================================================
// Ortak yerleşim: başlık satırı, oyuncu adları ve tahta, altta kart.
// ================================================================================================
function ReviewLayout({
  game,
  youAreBlack,
  board,
  headerAction,
  onBack,
  children,
}: {
  game: PlatformGame | undefined;
  youAreBlack: boolean;
  board: ReactNode;
  headerAction?: ReactNode;
  onBack: () => void;
  children: ReactNode;
}) {
  const bottomPlayer = youAreBlack ? game?.black : game?.white;
  const topPlayer = youAreBlack ? game?.white : game?.black;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Button variant="voltIcon" onPress={onBack} accessibilityLabel="Back">
          <ChevronLeftIcon size={20} color={colors.secondaryForeground} />
        </Button>
        <View style={styles.titleRow}>
          <Image source={require("../../../../assets/images/icons/icon-blunder-double.png")} style={styles.titleIcon} />
          <Text style={styles.title} accessibilityRole="header">
            Review Your Game
          </Text>
        </View>
        <View style={styles.headerAction}>{headerAction}</View>
      </View>

      <View style={styles.boardArea}>
        <View style={styles.topName}>
          <BoardPlayerName
            name={topPlayer?.username ?? null}
            elo={getRatingLabel(topPlayer?.rating)}
            color={youAreBlack ? "white" : "black"}
          />
        </View>
        <View style={styles.board}>{board}</View>
        <BoardPlayerName
          name={bottomPlayer?.username ?? null}
          elo={getRatingLabel(bottomPlayer?.rating)}
          color={youAreBlack ? "black" : "white"}
        />
      </View>

      <View style={styles.card}>{children}</View>
    </ScrollView>
  );
}

// ================================================================================================
// Analiz yokken: kontrol, cihazda analiz, kayıt ve hata durumları.
// ================================================================================================
function PendingReview({
  phase,
  game,
  playerColor,
  canAnalyze,
  onAnalyze,
  onCancel,
  onRetrySave,
  onRetryCheck,
  onBack,
}: {
  phase: Exclude<GameReviewPhase, { type: "ready" }>;
  game: PlatformGame | undefined;
  playerColor: "w" | "b" | null;
  canAnalyze: boolean;
  onAnalyze: () => void;
  onCancel: () => void;
  onRetrySave: () => void;
  onRetryCheck: () => void;
  onBack: () => void;
}) {
  const boardSize = useBoardSize({ horizontalPadding: spacing[4] });
  const youAreBlack = playerColor === "b";
  const fen = useMemo(() => (game ? game.fen || getImportedGameDisplayFen(game.pgn) : START_FEN), [game]);
  // Listede gösterilen "N moves" ile aynı birim: tam hamle (yarım hamle / 2, yukarı yuvarlanır).
  const moveCount = useMemo(() => Math.ceil((game ? (getMovesFromPgn(game.pgn)?.length ?? 0) : 0) / 2), [game]);

  return (
    <ReviewLayout
      game={game}
      youAreBlack={youAreBlack}
      onBack={onBack}
      board={<VoltBoard fen={fen} orientation={youAreBlack ? "black" : "white"} size={boardSize} />}
    >
      <VoltCoach title="Game review" message="Analyze this game to find the moves you missed." />

      {phase.type === "checking" ? <Status message={SAVED_ANALYSIS_STATUS} pending /> : null}

      {phase.type === "check-failed" ? (
        <>
          <Message tone="error">{phase.message}</Message>
          <Button label="Try again" onPress={onRetryCheck} fullWidth />
        </>
      ) : null}

      {phase.type === "unavailable" ? (
        <Message tone="error">
          This game has not been analyzed yet. Open it from the Analyze tab to analyze it on this device.
        </Message>
      ) : null}

      {phase.type === "analyzing" ? (
        <AnalysisProgress progress={phase.progress} moveCount={moveCount} onCancel={onCancel} />
      ) : null}

      {phase.type === "saving" ? <Status message="Saving analysis results…" pending /> : null}

      {phase.type === "save-failed" ? (
        <>
          <Message tone="error">{`The analysis is done but could not be saved: ${phase.message}`}</Message>
          <Button label="Try again" onPress={onRetrySave} fullWidth />
          <Button variant="voltMuted" label="Analyze Again" onPress={onAnalyze} fullWidth />
        </>
      ) : null}

      {phase.type === "analysis-failed" ? (
        <>
          <Message tone="error">{phase.message}</Message>
          <Button label="Analyze Again" onPress={onAnalyze} disabled={!canAnalyze} fullWidth />
        </>
      ) : null}

      {phase.type === "not-analyzed" ? (
        <Button label="Analyze Game" onPress={onAnalyze} disabled={!canAnalyze} fullWidth />
      ) : null}
    </ReviewLayout>
  );
}

function Status({ message, pending = false }: { message: string; pending?: boolean }) {
  return (
    <View style={styles.status} accessibilityLiveRegion="polite">
      {pending ? <ActivityIndicator color={colors.primary} size="large" /> : null}
      <Text variant="muted" style={styles.statusText}>
        {message}
      </Text>
    </View>
  );
}

// ================================================================================================
// Kayıtlı analiz: hata çözme.
// ================================================================================================
function MistakeReview({
  analysis,
  game,
  playerColor,
  initialMistakeId,
  finishLabel,
  canAnalyze,
  onAnalyze,
  onBack,
  onMessage,
}: {
  analysis: GameAnalysisWithMistakes;
  game: PlatformGame | undefined;
  playerColor: "w" | "b" | null;
  initialMistakeId: string | null;
  finishLabel: string;
  canAnalyze: boolean;
  onAnalyze: () => void;
  onBack: () => void;
  onMessage: (message: string, tone: "info" | "error") => void;
}) {
  const boardRef = useRef<VoltBoardHandle>(null);
  const feedback = useBoardFeedback();
  const boardSize = useBoardSize({ horizontalPadding: spacing[4] });
  const solver = useMistakeSolver({ analysis, initialMistakeId, feedback, boardRef, onFinish: onBack });
  const { activeMistake, mistakesByPly, dialog } = solver;

  // Yarım kalmış bir kayıt (hatalar var, sorular yok) tekrar analiz edilebilir; oyun "No mistakes" görünmez.
  const questionsMissing = hasMissingReviewQuestions(analysis, playerColor);
  const youAreBlack = playerColor === "b" || (playerColor === null && mistakesByPly[0]?.moment.turn === "b");
  const boardFen =
    activeMistake?.moment.fen ??
    (game ? game.fen || getImportedGameDisplayFen(game.pgn) : (analysis.criticalMoments[0]?.fen ?? START_FEN));
  const isFavorited = activeMistake ? solver.favoritedMistakeIds.has(activeMistake.mistake.id) : false;

  return (
    <>
      <SolveSuccessDialog
        open={dialog?.open ?? false}
        onClose={solver.closeDialog}
        title={dialog?.title ?? ""}
        buttonLabel={dialog?.nextMistakeId ? (dialog.buttonLabel ?? "Next mistake") : finishLabel}
        onContinue={solver.continueDialog}
        stats={dialog?.stats ?? null}
        voltScore={dialog?.voltScore ?? null}
        isVoltScoreLoading={dialog?.voltLoading ?? false}
      />

      <ReviewLayout
        game={game}
        youAreBlack={youAreBlack}
        onBack={onBack}
        headerAction={
          activeMistake ? (
            <FavoriteButton
              gameAnalysisMistakeId={activeMistake.mistake.id}
              isFavorited={isFavorited}
              onFavoritedChange={(favorited) => solver.handleFavoritedChange(activeMistake.mistake.id, favorited)}
              onMessage={onMessage}
            />
          ) : null
        }
        board={
          <VoltBoard
            ref={boardRef}
            key={`${activeMistake?.mistake.id ?? "game"}:${solver.boardKey}`}
            fen={boardFen}
            orientation={youAreBlack ? "black" : "white"}
            size={boardSize}
            interactive={solver.interactive}
            marks={solver.marks}
            onMove={solver.handleMove}
          />
        }
      >
        <VoltCoach title={solver.coachTitle} message={solver.coachMessage} />

        {solver.mistakes.length > 0 ? (
          <View style={styles.progressRow}>
            <View
              style={styles.progressTrack}
              accessibilityRole="progressbar"
              accessibilityLabel="Solved mistakes progress"
              accessibilityValue={{ min: 0, max: 100, now: solver.progressPercent }}
            >
              <View style={[styles.progressFill, { width: `${solver.progressPercent}%` }]} />
            </View>
            <View style={styles.progressBadge}>
              <ZapIcon size={20} color={webColors.white} fill={webColors.white} />
            </View>
          </View>
        ) : null}

        {questionsMissing ? <Text variant="error">{MISSING_QUESTIONS_MESSAGE}</Text> : null}

        {solver.mistakes.length > 0 ? (
          <MistakeStepper
            mistakes={solver.mistakes}
            originalMoveByPly={solver.playedSanByPly}
            qualityByPly={solver.qualityByPly}
            activeMistakeId={activeMistake?.mistake.id ?? null}
            completedMistakeIds={solver.completedMistakeIds}
            onSelectMistake={solver.selectMistake}
          />
        ) : !questionsMissing ? (
          <EmptyState
            icon={<TrophyIcon size={40} color={colors.primary} />}
            title="Great game!"
            message="The engine found no mistakes in your moves. There is nothing to review here."
          />
        ) : null}

        {questionsMissing && canAnalyze ? <Button label="Analyze Again" onPress={onAnalyze} fullWidth /> : null}

        {activeMistake && !solver.solved ? (
          <Button
            variant="voltGreen"
            label="Hint"
            icon={<EyeIcon size={18} color={webColors.white} />}
            onPress={solver.handleHint}
            disabled={!solver.canHint}
            fullWidth
          />
        ) : null}
      </ReviewLayout>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: {
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
    paddingHorizontal: spacing[4],
    paddingTop: spacing[2],
    paddingBottom: spacing[10],
    gap: spacing[4],
  },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing[2] },
  titleRow: { flexDirection: "row", alignItems: "center", gap: spacing[2], flexShrink: 1 },
  titleIcon: { width: 28, height: 28 },
  title: { fontSize: fontSize.xl, fontWeight: "700" },
  headerAction: { minWidth: 40, alignItems: "flex-end" },
  boardArea: { gap: spacing[2] },
  topName: { alignItems: "flex-end" },
  board: { alignItems: "center" },
  card: { backgroundColor: colors.card, borderRadius: radius.xl, padding: spacing[4], gap: spacing[4] },
  status: { alignItems: "center", gap: spacing[3] },
  statusText: { textAlign: "center", paddingHorizontal: spacing[4] },
  progressRow: { flexDirection: "row", alignItems: "center" },
  progressTrack: {
    flex: 1,
    height: 16,
    backgroundColor: colors.muted,
    borderTopLeftRadius: radius.full,
    borderBottomLeftRadius: radius.full,
    overflow: "hidden",
  },
  progressFill: { height: "100%", backgroundColor: colors.primary },
  progressBadge: {
    width: 40,
    height: 40,
    borderRadius: radius["2xl"],
    backgroundColor: webColors.red400,
    alignItems: "center",
    justifyContent: "center",
  },
});
