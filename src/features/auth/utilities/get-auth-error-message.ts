import { isAuthRetryableFetchError } from "@supabase/supabase-js";

import { NETWORK_ERROR_MESSAGE } from "@/api/api-error";

// Supabase'in kendi mesajı (web formlarıyla aynı). Bağlantı yoksa Supabase "Network request failed" gibi
// teknik bir metin döner; onun yerine API istemcisiyle aynı bağlantı mesajı gösterilir.
export function getAuthErrorMessage(error: Error): string {
  return isAuthRetryableFetchError(error) ? NETWORK_ERROR_MESSAGE : error.message;
}
