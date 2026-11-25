import type { Square } from "chess.js";
import { type RefObject, useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { CriticalMoment, CriticalMomentQuality } from "@/api/types/critical-moment";
import type { GameAnalysisWithMistakes } from "@/api/types/game-analysis-with-mistakes";
import type { VoltScoreResult } from "@/api/types/volt.types";
import { type BoardMark, parseUciSquares } from "@/components/board/board-marks";
import type { BoardFeedback } from "@/components/board/use-board-feedback";
import type { BoardMove, VoltBoardHandle } from "@/components/board/volt-board";
import { MISTAKE_VOLT_SCORING } from "@/features/game-analysis/constants/mistake-volt-scoring";
import { MistakeAttemptSession } from "@/features/game-analysis/services/mistake-attempt-session";
import { getTurnLabel } from "@/shared/chess/get-turn-label";
import { CORRECT_MOVE_HIGHLIGHT_CLEAR_DELAY_MS, WRONG_MOVE_REVERT_DELAY_MS } from "@/shared/constants/chess";
import { MAX_HINT_COUNT } from "@/shared/constants/move-sequence";
import { type PlayableQuestion, getMistakesByPly } from "@/shared/game-analysis/get-mistakes-by-ply";
import {
  createAttemptPayload,
  createSequenceCompleteStats,
} from "@/shared/user-sequence-attempt/create-attempt-payload";
import type { MoveSequenceCompleteDialogStats } from "@/shared/user-sequence-attempt/sequence-complete-dialog-stats";
import { updateCorrectStreak } from "@/shared/user-sequence-attempt/update-correct-streak";

// ================================================================================================
// Hata çözme mantığı, web'deki features/game-analysis/components/game-analysis-controller.tsx ile birebir:
// stepper, en iyi hamle ya da alternativeUci kabulü, yanlış hamlede geri alma, ipucu (MAX_HINT_COUNT), streak,
// çözülünce diğer iyi hamlenin gösterilmesi ve tamamlama penceresi. Ek olarak her hata bir deneme olarak
// kaydedilir (mobile-api.md → "Practicing a mistake").
// ================================================================================================

/** Diğer iyi hamle success dialog açılmadan önce bu süre kadar board'da kalır. */
const ALTERNATIVE_REVEAL_DURATION_MS = 2500;

/** Oyuncu iki iyi hamleden birini bulunca gösterilecek diğeri. */
type AlternativeReveal = { foundSan: string; uci: string; san: string };

function getCoachMessage(moment: CriticalMoment | null, playedMove: string, reveal: AlternativeReveal | null) {
  if (reveal) return `You found ${reveal.foundSan}. ${reveal.san} was also a good move here.`;
  if (!moment) return "Analyze this game to find the moves you missed.";
  if (!playedMove) return "Solve the original game position on the board.";

  const task = moment.alternativeUci
    ? "There are 2 good moves here, find one of them."
    : "Find the best move to play here.";
  return `You played ${playedMove} in the game. ${task}`;
}

function qualityTone(quality: CriticalMomentQuality): BoardMark["tone"] {
  if (quality === "blunder") return "blunder";
  if (quality === "miss") return "miss";
  return "mistake";
}

export type MistakeDialog = {
  open: boolean;
  title: string;
  buttonLabel: string;
  stats: MoveSequenceCompleteDialogStats | null;
  voltScore: VoltScoreResult | null;
  voltLoading: boolean;
  nextMistakeId: string | null;
};

export function useMistakeSolver({
  analysis,
  initialMistakeId,
  feedback,
  boardRef,
  onFinish,
}: {
  analysis: GameAnalysisWithMistakes;
  initialMistakeId: string | null;
  feedback: BoardFeedback;
  boardRef: RefObject<VoltBoardHandle | null>;
  /** Son hata da çözülünce dialog'daki düğme. */
  onFinish: () => void;
}) {
  const mistakesByPly = useMemo(() => getMistakesByPly(analysis), [analysis]);
  const mistakes = useMemo(() => mistakesByPly.map((item) => item.mistake), [mistakesByPly]);
  const playedSanByPly = useMemo<Record<number, string>>(
    () => Object.fromEntries(analysis.criticalMoments.map((moment) => [moment.ply, moment.playedSan])),
    [analysis],
  );
  const qualityByPly = useMemo<Record<number, CriticalMomentQuality>>(
    () => Object.fromEntries(analysis.criticalMoments.map((moment) => [moment.ply, moment.quality])),
    [analysis],
  );

  const [activeMistakeId, setActiveMistakeId] = useState<string | null>(() =>
    initialMistakeId && mistakes.some((mistake) => mistake.id === initialMistakeId)
      ? initialMistakeId
      : (mistakes[0]?.id ?? null),
  );
  const [completedMistakeIds, setCompletedMistakeIds] = useState<Set<string>>(() => new Set());
  const [favoritedMistakeIds, setFavoritedMistakeIds] = useState<Set<string>>(
    () => new Set(analysis.favoritedMistakeIds),
  );
  const [boardKey, setBoardKey] = useState(0);
  const [solved, setSolved] = useState(false);
  const [hintCount, setHintCount] = useState(0);
  // İpucu işaretleri: hintCount kadar seviye (1: taşın karesi, 2: taş ve hedef kare). Yanlış hamle gizler.
  const [hintsVisible, setHintsVisible] = useState(true);
  const [reverting, setReverting] = useState(false);
  const [feedbackMark, setFeedbackMark] = useState<BoardMark | null>(null);
  const [playedMoveCleared, setPlayedMoveCleared] = useState(false);
  const [alternativeReveal, setAlternativeReveal] = useState<AlternativeReveal | null>(null);
  const [dialog, setDialog] = useState<MistakeDialog | null>(null);

  // Timer ve skor takibi için refler (web ile aynı).
  const solvedRef = useRef(false);
  const startedAtRef = useRef(Date.now());
  const correctMoveCountRef = useRef(0);
  const wrongMoveCountRef = useRef(0);
  const totalHintCountRef = useRef(0);
  const currentCorrectStreakRef = useRef(0);
  const maxCorrectStreakRef = useRef(0);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const sessionRef = useRef<MistakeAttemptSession | null>(null);

  const activeMistake: PlayableQuestion | null =
    mistakesByPly.find((item) => item.mistake.id === activeMistakeId) ?? null;

  const currentPayload = useCallback(
    () =>
      createAttemptPayload(
        correctMoveCountRef.current,
        wrongMoveCountRef.current,
        totalHintCountRef.current,
        maxCorrectStreakRef.current,
        Date.now() - startedAtRef.current,
      ),
    [],
  );

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  const later = useCallback((callback: () => void, ms: number) => {
    timersRef.current.push(setTimeout(callback, ms));
  }, []);

  // Her hata (ve her yeniden kurulum) ayrı bir deneme.
  useEffect(() => {
    const sequenceId = activeMistake?.mistake.moveSequenceId;
    sessionRef.current = sequenceId ? new MistakeAttemptSession(sequenceId) : null;
    // activeMistake nesnesi değil kimliği önemli.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMistakeId, boardKey]);

  useEffect(
    () => () => {
      clearTimers();
      sessionRef.current?.abandon(currentPayload());
    },
    [clearTimers, currentPayload],
  );

  // ================================================================================================
  // Her hata ayrı bir deneme sayılır. Stats ve dialog state'i sıfırlanır.
  // ================================================================================================
  const resetMistakeAttempt = useCallback(() => {
    clearTimers();
    solvedRef.current = false;
    setSolved(false);
    setHintCount(0);
    setHintsVisible(true);
    setReverting(false);
    setFeedbackMark(null);
    setPlayedMoveCleared(false);
    setAlternativeReveal(null);
    setDialog(null);
    startedAtRef.current = Date.now();
    correctMoveCountRef.current = 0;
    wrongMoveCountRef.current = 0;
    totalHintCountRef.current = 0;
    currentCorrectStreakRef.current = 0;
    maxCorrectStreakRef.current = 0;
  }, [clearTimers]);

  const selectMistake = useCallback(
    (mistakeId: string) => {
      if (!solvedRef.current) sessionRef.current?.abandon(currentPayload());
      resetMistakeAttempt();
      setActiveMistakeId(mistakeId);
      setBoardKey((key) => key + 1);
    },
    [currentPayload, resetMistakeAttempt],
  );

  // ================================================================================================
  // Başarılı hamle: sıradaki hata, istatistikler, diğer iyi hamle ve dialog.
  // ================================================================================================
  function handleSuccess(question: PlayableQuestion, move: BoardMove) {
    solvedRef.current = true;
    setSolved(true);

    const nextCompleted = new Set(completedMistakeIds);
    nextCompleted.add(question.mistake.id);
    setCompletedMistakeIds(nextCompleted);

    const activeIndex = mistakesByPly.indexOf(question);
    const remaining = [...mistakesByPly.slice(activeIndex + 1), ...mistakesByPly.slice(0, activeIndex)].filter(
      (item) => !nextCompleted.has(item.mistake.id),
    );
    const nextMistakeId = remaining[0]?.mistake.id ?? null;
    const payload = currentPayload();

    // Volt Tracker'daki hatanın skoru sunucuda bu denemeyle güncellenir.
    const favorited = favoritedMistakeIds.has(question.mistake.id);
    const baseDialog: MistakeDialog = {
      open: false,
      title: nextMistakeId ? "Mistake solved!" : "Game review complete!",
      buttonLabel: nextMistakeId ? "Next mistake" : "Back to analysis",
      stats: createSequenceCompleteStats(payload),
      voltScore: null,
      voltLoading: favorited && sessionRef.current !== null,
      nextMistakeId,
    };
    setDialog(baseDialog);

    const session = sessionRef.current;
    if (session) {
      void session.complete(payload, favorited ? MISTAKE_VOLT_SCORING : null).then((voltScore) => {
        setDialog((current) => (current ? { ...current, voltScore, voltLoading: false } : current));
      });
    }

    // İki iyi hamleden biri bulunduysa diğeri dialog'dan önce gösterilir.
    const { bestUci, bestSan, alternativeUci, alternativeSan } = question.moment;
    const foundAlternative = move.uci === alternativeUci;
    const reveal: AlternativeReveal | null =
      alternativeUci && alternativeSan
        ? foundAlternative
          ? { foundSan: alternativeSan, uci: bestUci, san: bestSan }
          : { foundSan: bestSan, uci: alternativeUci, san: alternativeSan }
        : null;

    // Dialog, karedeki doğru hamle işareti kalkınca açılır. Alternatif varsa önce o gösterilir.
    later(() => {
      setFeedbackMark(null);
      if (!reveal) {
        setDialog((current) => (current ? { ...current, open: true } : current));
        return;
      }
      setAlternativeReveal(reveal);
      later(
        () => setDialog((current) => (current ? { ...current, open: true } : current)),
        ALTERNATIVE_REVEAL_DURATION_MS,
      );
    }, CORRECT_MOVE_HIGHLIGHT_CLEAR_DELAY_MS);
  }

  // ================================================================================================
  // Tahtada hamle yapıldı: doğru mu yanlış mı.
  // ================================================================================================
  function handleMove(move: BoardMove) {
    const question = activeMistake;
    if (!question || solvedRef.current) return;
    feedback.moved();

    // En iyi hamle veya ona yakın puanlı alternatif, ikisi de doğru sayılır.
    const { bestUci, alternativeUci, fen } = question.moment;
    const isCorrect = move.uci === bestUci || (alternativeUci != null && move.uci === alternativeUci);
    void sessionRef.current?.recordEvent({ eventType: "move", moveUci: move.uci, expectedUci: bestUci, isCorrect });

    if (isCorrect) {
      correctMoveCountRef.current += 1;
      updateCorrectStreak(currentCorrectStreakRef, maxCorrectStreakRef);
      setPlayedMoveCleared(true);
      setFeedbackMark({ square: move.to, tone: "correct", icon: true });
      feedback.correct();
      handleSuccess(question, move);
      return;
    }

    // Yanlış hamle: geri bildirim, sonra tahta pozisyona döner. İpucu işaretleri silinir (web'deki gibi).
    wrongMoveCountRef.current += 1;
    currentCorrectStreakRef.current = 0;
    sessionRef.current?.saveProgress(currentPayload());
    setFeedbackMark({ square: move.to, tone: "wrong", icon: true });
    setHintsVisible(false);
    setReverting(true);
    feedback.wrong();
    clearTimers();
    later(() => {
      boardRef.current?.reset(fen);
      setFeedbackMark(null);
      setReverting(false);
    }, WRONG_MOVE_REVERT_DELAY_MS);
  }

  function handleHint() {
    if (!activeMistake || solved || hintCount >= MAX_HINT_COUNT) return;
    const nextHintCount = hintCount + 1;
    setHintCount(nextHintCount);
    setHintsVisible(true);
    totalHintCountRef.current += 1;
    feedback.hint();
    void sessionRef.current?.recordEvent({
      eventType: "hint",
      hintLevel: nextHintCount as 1 | 2,
      expectedUci: activeMistake.moment.bestUci,
    });
  }

  function handleFavoritedChange(mistakeId: string, favorited: boolean) {
    setFavoritedMistakeIds((current) => {
      const next = new Set(current);
      if (favorited) next.add(mistakeId);
      else next.delete(mistakeId);
      return next;
    });
  }

  function closeDialog() {
    setDialog((current) => (current ? { ...current, open: false } : current));
  }

  function continueDialog() {
    const nextMistakeId = dialog?.nextMistakeId ?? null;
    closeDialog();
    if (nextMistakeId) selectMistake(nextMistakeId);
    else onFinish();
  }

  // ================================================================================================
  // Tahta işaretleri: oynanan hatalı hamle (ilk doğru hamleye kadar), ipucu, doğru/yanlış, diğer iyi hamle.
  // ================================================================================================
  const marks = useMemo<BoardMark[]>(() => {
    if (!activeMistake) return [];
    const result: BoardMark[] = [];
    const played = parseUciSquares(activeMistake.moment.playedUci);
    if (played && !playedMoveCleared) {
      result.push({ square: played.from, tone: "played" });
      result.push({ square: played.to, tone: qualityTone(activeMistake.moment.quality), icon: true });
    }
    const hint = parseUciSquares(activeMistake.moment.bestUci);
    if (hint && hintsVisible && hintCount > 0 && !solved) {
      result.push({ square: hint.from, tone: "hint" });
      if (hintCount > 1) result.push({ square: hint.to as Square, tone: "hint" });
    }
    if (feedbackMark) result.push(feedbackMark);
    const reveal = parseUciSquares(alternativeReveal?.uci);
    if (reveal) {
      result.push({ square: reveal.from, tone: "alternative" });
      result.push({ square: reveal.to, tone: "alternative", icon: true });
    }
    return result;
  }, [activeMistake, alternativeReveal, feedbackMark, hintCount, hintsVisible, playedMoveCleared, solved]);

  const playedMove = activeMistake ? (playedSanByPly[activeMistake.mistake.ply]?.trim() ?? "") : "";

  return {
    mistakes,
    mistakesByPly,
    playedSanByPly,
    qualityByPly,
    activeMistake,
    completedMistakeIds,
    favoritedMistakeIds,
    boardKey,
    solved,
    hintCount,
    canHint: activeMistake !== null && !solved && hintCount < MAX_HINT_COUNT,
    interactive: activeMistake !== null && !solved && !reverting,
    marks,
    coachTitle: activeMistake ? getTurnLabel(activeMistake.moment.fen) : "Game review",
    coachMessage: getCoachMessage(activeMistake?.moment ?? null, playedMove, alternativeReveal),
    progressPercent: mistakes.length > 0 ? Math.round((completedMistakeIds.size / mistakes.length) * 100) : 0,
    dialog,
    selectMistake,
    handleMove,
    handleHint,
    handleFavoritedChange,
    closeDialog,
    continueDialog,
  };
}
