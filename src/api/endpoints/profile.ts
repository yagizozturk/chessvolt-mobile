import { api } from "@/api/client";
import type {
  UpdatePlatformUsernamesBody,
  UpdatePlatformUsernamesData,
  UpdateUsernameBody,
  UpdateUsernameData,
} from "@/api/types/endpoints";
import type { UserProfileData } from "@/api/types/user-profile";

// GET /http/profile: profil ve onboarding durumu. Profil satırı yoksa sunucu oluşturur.
export function fetchProfile(): Promise<UserProfileData> {
  return api.get<UserProfileData>("/http/profile");
}

// PATCH /http/profile/username: 400 mesajları kullanıcıya gösterilebilir.
export function updateUsername(body: UpdateUsernameBody): Promise<UpdateUsernameData> {
  return api.patch<UpdateUsernameData>("/http/profile/username", body);
}

// PATCH /http/profile/platform-usernames: iki alan da zorunlu; değişmeyenin mevcut değeri gönderilir.
export function updatePlatformUsernames(body: UpdatePlatformUsernamesBody): Promise<UpdatePlatformUsernamesData> {
  return api.patch<UpdatePlatformUsernamesData>("/http/profile/platform-usernames", body);
}
