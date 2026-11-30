import { ApiError, GENERIC_ERROR_MESSAGE, NETWORK_ERROR_MESSAGE } from "@/api/api-error";
import type { ApiResponse } from "@/api/types/api-response";
import { getApiBaseUrl } from "@/config/env";

// ================================================================================================
// Web API istemcisi (mobile-api.md → Basics, Authentication).
// - Her istekte Authorization: Bearer <access_token>
// - 401 → bir kez refresh + tekrar; yine 401 ise onUnauthorized (çıkış)
// - { success, data, error } zarfı açılır; başarısızsa ApiError fırlatılır
// Token kaynağı Supabase'dir ama istemci onu bilmez: configureApiAuth ile bağlanır.
// ================================================================================================

export type ApiAuthHandlers = {
  getAccessToken: () => Promise<string | null>;
  /** Oturumu yeniler ve yeni access token'ı döner; yenilenemezse null. */
  refreshAccessToken: () => Promise<string | null>;
  /** Yenilemeden sonra da 401: kullanıcı çıkış yapar. */
  onUnauthorized: () => Promise<void>;
};

type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE";

const REQUEST_TIMEOUT_MS = 30_000;

let authHandlers: ApiAuthHandlers | null = null;
let refreshInFlight: Promise<string | null> | null = null;

export function configureApiAuth(handlers: ApiAuthHandlers) {
  authHandlers = handlers;
}

// Aynı anda 401 alan istekler tek bir refresh'i bekler.
function refreshOnce(handlers: ApiAuthHandlers): Promise<string | null> {
  refreshInFlight ??= handlers.refreshAccessToken().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

async function send(method: HttpMethod, url: string, body: unknown, token: string | null): Promise<Response> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    return await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    throw new ApiError(NETWORK_ERROR_MESSAGE, 0);
  } finally {
    clearTimeout(timeout);
  }
}

async function readEnvelope<T>(response: Response): Promise<ApiResponse<T> | null> {
  try {
    const json: unknown = await response.json();
    return json !== null && typeof json === "object" && "success" in json ? (json as ApiResponse<T>) : null;
  } catch {
    return null;
  }
}

export async function apiRequest<T>(method: HttpMethod, path: string, body?: unknown): Promise<T> {
  if (__DEV__ && (!path.startsWith("/http/") || path.endsWith("/"))) {
    throw new Error(`API path must start with /http/ and must not end with '/': ${path}`);
  }

  const url = `${getApiBaseUrl()}${path}`;
  const handlers = authHandlers;

  let response = await send(method, url, body, (await handlers?.getAccessToken()) ?? null);

  if (response.status === 401 && handlers) {
    const refreshedToken = await refreshOnce(handlers);
    if (refreshedToken) response = await send(method, url, body, refreshedToken);
    if (response.status === 401) {
      await handlers.onUnauthorized();
      throw new ApiError("Unauthorized", 401);
    }
  }

  const envelope = await readEnvelope<T>(response);

  if (!response.ok || !envelope?.success) {
    throw new ApiError(envelope?.error ?? GENERIC_ERROR_MESSAGE, response.status, envelope?.code ?? null);
  }

  // data, başarılı yanıtta T'dir (bazı endpoint'lerde bilerek null, ör. GET /http/game-analysis/{id}).
  return envelope.data as T;
}

export const api = {
  get: <T>(path: string) => apiRequest<T>("GET", path),
  post: <T>(path: string, body?: unknown) => apiRequest<T>("POST", path, body ?? {}),
  patch: <T>(path: string, body: unknown) => apiRequest<T>("PATCH", path, body),
  delete: <T>(path: string, body?: unknown) => apiRequest<T>("DELETE", path, body),
};
