import { api } from "@/api/client";
import type {
  AttemptEventBody,
  AttemptEventData,
  StartAttemptBody,
  StartAttemptData,
  UpdateAttemptBody,
  UpdateAttemptData,
} from "@/api/types/endpoints";

// POST /http/move-sequence/{sequenceId}/attempt (mobile-api.md → Practice attempts). Yanıtın data'sında ikinci bir
// success alanı vardır. Oyun hataları rating'i değiştirmez; rating'i sadece sunucu, puzzle denemelerinde değiştirir.
export function startAttempt(sequenceId: string): Promise<StartAttemptData> {
  const body: StartAttemptBody = { status: "started" };
  return api.post<StartAttemptData>(`/http/move-sequence/${encodeURIComponent(sequenceId)}/attempt`, body);
}

export function updateAttempt(sequenceId: string, body: UpdateAttemptBody): Promise<UpdateAttemptData> {
  return api.post<UpdateAttemptData>(`/http/move-sequence/${encodeURIComponent(sequenceId)}/attempt`, body);
}

// POST /http/user-sequence-attempt/{attemptId}/event: isteğe bağlı analitik kaydı; Volt kullanmaz.
export function recordAttemptEvent(attemptId: string, body: AttemptEventBody): Promise<AttemptEventData> {
  return api.post<AttemptEventData>(`/http/user-sequence-attempt/${encodeURIComponent(attemptId)}/event`, body);
}
