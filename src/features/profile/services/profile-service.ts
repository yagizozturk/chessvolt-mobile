import { getErrorMessage } from "@/api/api-error";
import { fetchProfile, updateUsername } from "@/api/endpoints/profile";
import type { UserProfileData } from "@/api/types/user-profile";
import { useProfileStore } from "@/features/profile/store/profile-store";
import { MAX_USERNAME_LENGTH } from "@/shared/constants/profile-limits";

// ================================================================================================
// Apple ilk girişte adı verir ama Apple kimlik token'ında ad olmadığı için profil satırı
// (auth.users trigger'ı, full_name) adsız oluşur. Ad burada bekletilir; profil yüklenince
// username boşsa PATCH /http/profile/username ile yazılır. Başarısız olursa sessizce geçilir.
// ================================================================================================
let pendingDisplayName: string | null = null;

export function setPendingDisplayName(name: string | null) {
  pendingDisplayName = name?.trim().slice(0, MAX_USERNAME_LENGTH) || null;
}

async function applyPendingDisplayName(profile: UserProfileData): Promise<UserProfileData> {
  const name = pendingDisplayName;
  pendingDisplayName = null;
  if (!name || profile.username) return profile;

  try {
    const { username } = await updateUsername({ username: name });
    return { ...profile, username };
  } catch {
    return profile;
  }
}

// GET /http/profile → profile store. Hata olursa loading ekranı tekrar dene / çıkış gösterir.
export async function loadProfile(): Promise<void> {
  const { setLoading, setProfile, setError } = useProfileStore.getState();
  setLoading();
  try {
    setProfile(await applyPendingDisplayName(await fetchProfile()));
  } catch (error) {
    setError(getErrorMessage(error, "We couldn't load your profile."));
  }
}

// Profil ekranında aşağı çekip yenileme: store'un durumuna dokunmaz, sadece veriyi tazeler.
export async function refreshProfile(): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    useProfileStore.getState().setProfile(await fetchProfile());
    return { ok: true };
  } catch (error) {
    return { ok: false, error: getErrorMessage(error, "We couldn't refresh your profile.") };
  }
}
