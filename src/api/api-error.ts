// ================================================================================================
// Başarısız bir API çağrısı. message: sunucunun "error" alanı (İngilizce, kullanıcıya gösterilebilir)
// ya da ağ hatası mesajı. status: HTTP durumu; ağ hatasında 0.
// ================================================================================================
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export const NETWORK_ERROR_MESSAGE = "Could not reach ChessVolt. Check your connection and try again.";
export const GENERIC_ERROR_MESSAGE = "Something went wrong. Please try again.";

export function getErrorMessage(error: unknown, fallback = GENERIC_ERROR_MESSAGE): string {
  if (error instanceof ApiError) return error.message;
  return fallback;
}
