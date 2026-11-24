import { getErrorMessage } from "@/api/api-error";
import { fetchProfile } from "@/api/endpoints/profile";
import { useProfileStore } from "@/features/profile/store/profile-store";

// GET /http/profile → profile store. Hata olursa loading ekranı tekrar dene / çıkış gösterir.
export async function loadProfile(): Promise<void> {
  const { setLoading, setProfile, setError } = useProfileStore.getState();
  setLoading();
  try {
    setProfile(await fetchProfile());
  } catch (error) {
    setError(getErrorMessage(error, "We couldn't load your profile."));
  }
}
