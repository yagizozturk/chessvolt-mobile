import { ApiError, getErrorMessage } from "@/api/api-error";
import { deleteAccount } from "@/api/endpoints/account";
import { supabase } from "@/features/auth/services/supabase-client";

// ================================================================================================
// DELETE /http/account → signOut({ scope: "local" }) → (guard) giriş ekranı. mobile-api.md → Deleting the account.
// Hata mesajları sunucudan gelir ve kullanıcıya gösterilebilir:
// 403 admin hesabı · 500 silinemedi · 503 silme şu an kullanılamıyor.
// ================================================================================================
export async function deleteAccountAndSignOut(): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await deleteAccount();
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      // İstemci zaten çıkış yaptırdı (ikinci 401).
      return { ok: false, error: "Your session has expired. Sign in again to delete your account." };
    }
    return { ok: false, error: getErrorMessage(error, "Could not delete your account. Please try again.") };
  }

  // Kullanıcı artık yok; token'lar geçersiz. Sadece bu cihazdaki oturum temizlenir.
  await supabase.auth.signOut({ scope: "local" });
  return { ok: true };
}
