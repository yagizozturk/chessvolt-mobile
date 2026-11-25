import { AppState, type AppStateStatus } from "react-native";

import type { AppActivity } from "@/engine/types";

// ================================================================================================
// AppState tabanlı ön plan bilgisi. "inactive" (iOS'ta bildirim merkezi, uygulama değiştirici geçişi) ön plan
// sayılır: süreç çalışmaya devam eder. Sadece "background" aramayı durdurur.
// ================================================================================================

const isForegroundState = (state: AppStateStatus) => state !== "background";

export const appStateActivity: AppActivity = {
  isForeground: () => isForegroundState(AppState.currentState),
  onChange(listener) {
    let foreground = isForegroundState(AppState.currentState);
    const subscription = AppState.addEventListener("change", (state) => {
      const next = isForegroundState(state);
      if (next === foreground) return;
      foreground = next;
      listener(next);
    });
    return () => subscription.remove();
  },
};
