import { useAudioPlayer } from "expo-audio";
import * as Haptics from "expo-haptics";
import { useCallback, useMemo } from "react";

import { useBoardSoundsStore } from "@/features/profile/store/board-sounds-store";

// ================================================================================================
// Web: lib/shared/hooks/sound/use-board-sounds.ts. Aynı dosyalar (public/audio → assets/audio) ve sesler;
// profildeki "Board sounds" ayarı kapalıysa ses çalmaz. Mobilde ek olarak hafif titreşim var (ses ayarından
// bağımsız; web'de karşılığı yok).
// ================================================================================================

const SOUNDS = {
  correctMove: { source: require("../../../assets/audio/voltboard-correct-move.mp3"), volume: 1 },
  wrongMove: { source: require("../../../assets/audio/voltboard-false-move.mp3"), volume: 0.5 },
  hint: { source: require("../../../assets/audio/magic.mp3"), volume: 1 },
  levelUp: { source: require("../../../assets/audio/sound-level-up.mp3"), volume: 1 },
} as const;

type Player = ReturnType<typeof useAudioPlayer>;

function replay(player: Player, volume: number) {
  player.volume = volume;
  void player.seekTo(0).then(() => player.play());
}

function haptic(action: () => Promise<void>) {
  action().catch(() => undefined);
}

export function useBoardFeedback() {
  const enabled = useBoardSoundsStore((state) => state.enabled);
  const correct = useAudioPlayer(SOUNDS.correctMove.source);
  const wrong = useAudioPlayer(SOUNDS.wrongMove.source);
  const hint = useAudioPlayer(SOUNDS.hint.source);
  const levelUp = useAudioPlayer(SOUNDS.levelUp.source);

  const play = useCallback(
    (player: Player, volume: number) => {
      if (enabled) replay(player, volume);
    },
    [enabled],
  );

  return useMemo(
    () => ({
      /** Oyuncu tahtada bir taş oynattı. */
      moved: () => haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
      correct: () => {
        play(correct, SOUNDS.correctMove.volume);
        haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
      },
      wrong: () => {
        play(wrong, SOUNDS.wrongMove.volume);
        haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error));
      },
      hint: () => {
        play(hint, SOUNDS.hint.volume);
        haptic(() => Haptics.selectionAsync());
      },
      levelUp: () => play(levelUp, SOUNDS.levelUp.volume),
    }),
    [correct, hint, levelUp, play, wrong],
  );
}

export type BoardFeedback = ReturnType<typeof useBoardFeedback>;
