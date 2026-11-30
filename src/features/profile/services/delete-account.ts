import type { User } from "@supabase/supabase-js";

import { ApiError, getErrorMessage } from "@/api/api-error";
import { deleteAccount } from "@/api/endpoints/account";
import { type AppleReauthorizationResult, reauthorizeWithApple } from "@/features/auth/services/social-auth";
import { supabase } from "@/features/auth/services/supabase-client";

// ================================================================================================
// mobile-api.md → Deleting the account:
// 1. Kullanıcının Apple kimliği varsa silmeden hemen önce Apple'dan authorizationCode alınır (önceden değil:
//    tek kullanımlık, 5 dakikada doluyor) ve DELETE /http/account body'sinde gönderilir. Sunucu onunla
//    kullanıcının Apple token'larını iptal eder (App Store 5.1.1(v)).
// 2. Apple ekranı iptal edilirse silme de iptal olur.
// 3. 400 + code "apple_reauth_required": hesapta Apple kimliği var ama kod gitmedi (ör. Supabase aynı e-postalı
//    bir Apple kimliğini bağlamış). Yeniden yetkilendirilip bir kez tekrar denenir; sunucunun bu metni web
//    kullanıcıları için yazılmış olduğundan gösterilmez.
// 4. Başarıda signOut({ scope: "local" }) → (guard) giriş ekranı.
// Diğer hatalarda sunucunun mesajı gösterilir: 403 admin_account · 500 failed · 503 unavailable.
// ================================================================================================
export type DeleteAccountResult = { ok: true } | { ok: false; cancelled: true } | { ok: false; error: string };

const APPLE_REAUTH_REQUIRED = "apple_reauth_required";
const GENERIC_DELETE_ERROR = "Could not delete your account. Please try again.";

export const APPLE_REAUTH_CANCELLED_MESSAGE =
  "Apple sign-in was cancelled, so your account was not deleted. Confirm with your Apple ID to delete it.";

export function hasAppleIdentity(user: User | null | undefined): boolean {
  if (!user) return false;
  if (user.identities?.some((identity) => identity.provider === "apple")) return true;
  const providers: unknown = user.app_metadata?.providers;
  return Array.isArray(providers) && providers.includes("apple");
}

function isAppleReauthRequired(error: unknown): boolean {
  return error instanceof ApiError && error.status === 400 && error.code === APPLE_REAUTH_REQUIRED;
}

function reauthFailure(result: Exclude<AppleReauthorizationResult, { ok: true }>): DeleteAccountResult {
  return result.cancelled ? { ok: false, cancelled: true } : { ok: false, error: result.error };
}

export async function deleteAccountAndSignOut(): Promise<DeleteAccountResult> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  try {
    let appleAuthorizationCode: string | null = null;

    if (hasAppleIdentity(session?.user)) {
      const reauth = await reauthorizeWithApple();
      if (!reauth.ok) return reauthFailure(reauth);
      appleAuthorizationCode = reauth.authorizationCode;
    }

    try {
      await deleteAccount(appleAuthorizationCode ? { appleAuthorizationCode } : undefined);
    } catch (error) {
      // Kod zaten gönderildiyse tekrar sormak döngüye girer; genel hata gösterilir.
      if (!isAppleReauthRequired(error) || appleAuthorizationCode) throw error;
      const reauth = await reauthorizeWithApple();
      if (!reauth.ok) return reauthFailure(reauth);
      await deleteAccount({ appleAuthorizationCode: reauth.authorizationCode });
    }
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      // İstemci zaten çıkış yaptırdı (ikinci 401).
      return { ok: false, error: "Your session has expired. Sign in again to delete your account." };
    }
    if (isAppleReauthRequired(error)) return { ok: false, error: GENERIC_DELETE_ERROR };
    return { ok: false, error: getErrorMessage(error, GENERIC_DELETE_ERROR) };
  }

  // Kullanıcı artık yok; token'lar geçersiz. Sadece bu cihazdaki oturum temizlenir.
  await supabase.auth.signOut({ scope: "local" });
  return { ok: true };
}
