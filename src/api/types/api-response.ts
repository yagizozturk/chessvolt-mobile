// Kaynak: chessvolt.com/api-client/route-handler.ts (ApiResponse)
// Kopya, mobil için değiştirme. Değişiklik önce web reposunda yapılır.

export type ApiResponse<T = unknown> = {
  success: boolean;
  data?: T;
  error?: string;
};
