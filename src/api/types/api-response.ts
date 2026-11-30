// Kaynak: chessvolt.com/api-client/route-handler.ts (ApiResponse)
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.

export type ApiResponse<T = unknown> = {
  success: boolean;
  data?: T;
  error?: string;
  /** Machine-readable reason, only on errors the client has to react to (for example `apple_reauth_required`). */
  code?: string;
};
