import { api } from "@/api/client";
import type { DeleteAccountData } from "@/api/types/endpoints";

// DELETE /http/account: hesabı ve tüm veriyi kalıcı siler. Sonra signOut({ scope: "local" }).
// 403: admin hesabı · 500: silinemedi · 503: sunucuda servis anahtarı yok.
export function deleteAccount(): Promise<DeleteAccountData> {
  return api.delete<DeleteAccountData>("/http/account");
}
