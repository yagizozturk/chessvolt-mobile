import { api } from "@/api/client";
import type { DeleteAccountBody, DeleteAccountData } from "@/api/types/endpoints";

// DELETE /http/account: hesabı ve tüm veriyi kalıcı siler. Sonra signOut({ scope: "local" }).
// Apple kimliği olan hesaplar body'de taze bir appleAuthorizationCode gönderir; yoksa body gönderilmez.
// Hata code'ları: 400 apple_reauth_required · 403 admin_account · 500 failed · 503 unavailable.
export function deleteAccount(body?: DeleteAccountBody): Promise<DeleteAccountData> {
  return api.delete<DeleteAccountData>("/http/account", body);
}
