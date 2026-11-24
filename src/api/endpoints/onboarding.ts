import { api } from "@/api/client";
import type { CompleteOnboardingBody, CompleteOnboardingData } from "@/api/types/endpoints";

// POST /http/onboarding/complete: bir kez çalışır (ikincisi 409). 422/429/502 mesajları kullanıcı içindir.
export function completeOnboarding(body: CompleteOnboardingBody): Promise<CompleteOnboardingData> {
  return api.post<CompleteOnboardingData>("/http/onboarding/complete", body);
}
