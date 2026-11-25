import type { AppActivity } from "@/engine/types";

// ================================================================================================
// Sadece uygulama ön plandayken ilerleyen zamanlayıcı. iOS arka plandaki süreci askıya alır; normal bir
// setTimeout dönüşte hemen dolar ve arka planda geçen süreyi de saymış olur (spike bulgusu).
//   - Arka plana geçince durur, kalan süreyi saklar; ön plana dönünce kalan süreyle devam eder.
//   - Zamanlayıcı planlanandan belirgin geç dolarsa (AppState olayı gelmeden süreç askıya alınmış) süre dolmuş
//     sayılmaz: onSuspended verilmişse o çağrılır, verilmemişse aynı kalan süreyle yeniden kurulur.
// Duvar saati (Date.now) kullanılır: askıya alınmayı ölçmesi gereken saat budur.
// ================================================================================================

/** Zamanlayıcı planlanandan bu kadar geç dolarsa süreç askıya alınmış sayılır. */
export const SUSPENSION_MARGIN_MS = 1_500;

export type ForegroundTimerOptions = {
  activity: AppActivity;
  ms: number;
  onExpire: () => void;
  /** Askıya alınma fark edildiğinde. Verilmezse zamanlayıcı kalan süreyle yeniden kurulur. */
  onSuspended?: () => void;
  now?: () => number;
};

/** Zamanlayıcıyı kurar; iptal fonksiyonu döner. */
export function startForegroundTimer({
  activity,
  ms,
  onExpire,
  onSuspended,
  now = Date.now,
}: ForegroundTimerOptions): () => void {
  let remaining = ms;
  let armedAt = 0;
  let handle: ReturnType<typeof setTimeout> | null = null;
  let done = false;

  const disarm = () => {
    if (handle) clearTimeout(handle);
    handle = null;
  };

  const arm = () => {
    if (done || handle || !activity.isForeground()) return;
    armedAt = now();
    handle = setTimeout(fire, remaining);
  };

  function fire() {
    handle = null;
    if (done) return;
    if (now() - armedAt > remaining + SUSPENSION_MARGIN_MS) {
      if (onSuspended) {
        finish();
        onSuspended();
      } else {
        arm();
      }
      return;
    }
    finish();
    onExpire();
  }

  const unsubscribe = activity.onChange((foreground) => {
    if (done) return;
    if (foreground) {
      arm();
      return;
    }
    if (handle) {
      remaining = Math.max(0, remaining - (now() - armedAt));
      disarm();
    }
  });

  function finish() {
    done = true;
    disarm();
    unsubscribe();
  }

  arm();
  return () => {
    if (!done) finish();
  };
}
