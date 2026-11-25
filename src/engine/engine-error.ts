// Hermes'te DOMException yok; iptal ve zaman aşımı bu sınıfla taşınır. code "aborted" iken name "AbortError".
export type EngineErrorCode =
  "aborted" | "start-timeout" | "search-timeout" | "no-score" | "failed" | "busy" | "not-started" | "unavailable";

export class EngineError extends Error {
  readonly code: EngineErrorCode;

  constructor(code: EngineErrorCode, message: string) {
    super(message);
    this.code = code;
    this.name = code === "aborted" ? "AbortError" : "EngineError";
  }
}

export function isEngineError(error: unknown): error is EngineError {
  return error instanceof Error && typeof (error as Partial<EngineError>).code === "string";
}

export function isAbortError(error: unknown): boolean {
  return isEngineError(error) && error.code === "aborted";
}

export function throwIfAborted(signal: AbortSignal | undefined) {
  if (signal?.aborted) throw new EngineError("aborted", "Analysis aborted");
}
