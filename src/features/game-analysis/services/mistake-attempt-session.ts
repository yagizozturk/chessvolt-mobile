import { recordAttemptEvent, startAttempt, updateAttempt } from "@/api/endpoints/attempts";
import type { AttemptEventBody, UpdateAttemptBody } from "@/api/types/endpoints";
import type { VoltScoreResult } from "@/api/types/volt.types";
import type { AttemptPayload } from "@/shared/user-sequence-attempt/create-attempt-payload";

// ================================================================================================
// Bir hatanın tek denemesi (mobile-api.md → "Practicing a mistake", web: use-sequence-attempt.ts).
//   - Deneme ilk eylemde (hamle, ipucu) başlar, sayfa açılınca değil: "started" → attemptId, sonra "start" olayı.
//   - Yanlış hamle: sayaçlar "started" ile ara kayıt olarak yazılır; deneme açık kalır.
//   - Çözüldü: "complete" olayı ve "completed" kaydı. Hata Volt Tracker'daysa voltScore istenir.
//   - Çözülmeden bırakıldı (başka hataya geçiş, ekrandan çıkış): "abandoned".
// Kayıtlar arka planda gider; başarısız olurlarsa oyuncunun akışı bozulmaz. Oyun hataları rating'i değiştirmez.
// ================================================================================================

export type VoltScoring = { totalMoveCount: number; rating: number };

export class MistakeAttemptSession {
  private attemptId: string | null = null;
  private startPromise: Promise<string | null> | null = null;
  private finished = false;
  private readonly startedAt = Date.now();

  constructor(private readonly sequenceId: string) {}

  elapsedMs() {
    return Date.now() - this.startedAt;
  }

  private ensureStarted(): Promise<string | null> {
    if (this.attemptId) return Promise.resolve(this.attemptId);
    this.startPromise ??= (async () => {
      try {
        const { attemptId } = await startAttempt(this.sequenceId);
        this.attemptId = attemptId;
        void this.send({ eventType: "start" }, attemptId);
        return attemptId;
      } catch (error) {
        this.startPromise = null;
        if (__DEV__) console.warn("[attempt] start failed", error);
        return null;
      }
    })();
    return this.startPromise;
  }

  private async send(event: AttemptEventBody, attemptId: string) {
    try {
      await recordAttemptEvent(attemptId, { ...event, timeFromStartMs: event.timeFromStartMs ?? this.elapsedMs() });
    } catch (error) {
      if (__DEV__) console.warn("[attempt] event failed", error);
    }
  }

  private async save(body: Omit<UpdateAttemptBody, "attemptId">): Promise<VoltScoreResult | null> {
    const attemptId = await this.ensureStarted();
    if (!attemptId) return null;
    try {
      const data = await updateAttempt(this.sequenceId, { attemptId, ...body });
      return data.voltScore ?? null;
    } catch (error) {
      if (__DEV__) console.warn("[attempt] save failed", error);
      return null;
    }
  }

  async recordEvent(event: AttemptEventBody) {
    if (this.finished) return;
    const attemptId = await this.ensureStarted();
    if (attemptId) await this.send(event, attemptId);
  }

  /** Yanlış hamle sonrası ara kayıt. */
  saveProgress(counters: AttemptPayload) {
    if (this.finished) return;
    void this.save({ status: "started", ...counters });
  }

  async complete(counters: AttemptPayload, voltScore: VoltScoring | null): Promise<VoltScoreResult | null> {
    if (this.finished) return null;
    this.finished = true;
    const attemptId = await this.ensureStarted();
    if (!attemptId) return null;
    await this.send({ eventType: "complete" }, attemptId);
    return this.save({ status: "completed", ...counters, ...(voltScore ? { voltScore } : {}) });
  }

  /** Sadece başlamış ve bitmemiş bir denemeyi kapatır. */
  abandon(counters: AttemptPayload) {
    if (this.finished || !this.startPromise) return;
    this.finished = true;
    void (async () => {
      const attemptId = await this.startPromise;
      if (!attemptId) return;
      await this.send({ eventType: "abandon" }, attemptId);
      await this.save({ status: "abandoned", ...counters });
    })();
  }
}
