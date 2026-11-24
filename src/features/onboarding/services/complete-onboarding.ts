import { ApiError, getErrorMessage } from "@/api/api-error";
import { completeOnboarding } from "@/api/endpoints/onboarding";
import { loadProfile } from "@/features/profile/services/profile-service";
import { useProfileStore } from "@/features/profile/store/profile-store";

// ================================================================================================
// POST /http/onboarding/complete. Web: features/onboarding/components/onboarding-form.tsx.
// Başarıda yanıttaki profil store'a yazılır; onboardingCompleted true olunca root layout (tabs)'a geçer.
// 409 (zaten tamamlanmış, ör. web'de bitirildi): profil yeniden okunur, kullanıcı sekmelere geçer.
// 422 / 429 / 502 mesajları kullanıcı için yazılmış; olduğu gibi gösterilir.
// ================================================================================================
export async function finishOnboarding(input: {
  chesscomUsername: string;
  lichessUsername: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const data = await completeOnboarding({
      chesscomUsername: input.chesscomUsername.trim() || null,
      lichessUsername: input.lichessUsername.trim() || null,
    });
    if (data.profile) useProfileStore.getState().setProfile(data.profile);
    else await loadProfile();
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) {
      await loadProfile();
      return { ok: true };
    }
    return { ok: false, error: getErrorMessage(error, "Could not finish onboarding. Please try again.") };
  }
}
