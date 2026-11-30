import type { AuthError, EmailOtpType } from "@supabase/supabase-js";

import { AUTH_CALLBACK_URL } from "@/features/auth/constants/auth-redirects";
import { supabase } from "@/features/auth/services/supabase-client";
import { getAuthErrorMessage } from "@/features/auth/utilities/get-auth-error-message";

// ================================================================================================
// Supabase auth çağrıları. Hata mesajları web formlarındaki gibi Supabase'in kendi mesajıdır
// (error.message); doğrulama mesajları ekranlarda, web'le aynı metinlerle.
// ================================================================================================

export type AuthResult = { ok: true } | { ok: false; error: string };

function fail(error: AuthError | Error): AuthResult {
  return { ok: false, error: getAuthErrorMessage(error) };
}

export async function signInWithEmail(email: string, password: string): Promise<AuthResult> {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  return error ? fail(error) : { ok: true };
}

export type SignUpResult = { ok: true; needsEmailConfirmation: boolean } | { ok: false; error: string };

// Web: signup-form.tsx. full_name metadata'sı profilin görünen adı olur.
export async function signUpWithEmail(name: string, email: string, password: string): Promise<SignUpResult> {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: { full_name: name.trim() },
      emailRedirectTo: AUTH_CALLBACK_URL,
    },
  });

  if (error) return { ok: false, error: getAuthErrorMessage(error) };

  if (data.user?.identities?.length === 0) {
    return { ok: false, error: "An account with this email already exists. Please sign in." };
  }

  // Oturum yoksa Supabase e-posta onayı istiyor.
  return { ok: true, needsEmailConfirmation: !data.session };
}

// Normal çıkış sadece bu cihazın oturumunu kapatır; web'deki oturum açık kalır.
export async function signOut(): Promise<AuthResult> {
  const { error } = await supabase.auth.signOut({ scope: "local" });
  return error ? fail(error) : { ok: true };
}

// ================================================================================================
// chessvolt://auth/callback?code=... → oturum. Aynı kod iki kez gelebilir (Android'de OAuth
// dönüşü hem openAuthSessionAsync'e hem router'a düşer); ikinci çağrı ilkinin sonucunu bekler.
// ================================================================================================
const codeExchanges = new Map<string, Promise<AuthResult>>();

// flowId: linkte sb_flow_id varsa (supabase-js experimental.appendPkceFlowIdToRedirects). Yoksa son akışın verifier'ı.
export function exchangeAuthCode(code: string, flowId?: string): Promise<AuthResult> {
  let exchange = codeExchanges.get(code);
  if (!exchange) {
    exchange = supabase.auth
      .exchangeCodeForSession(code, flowId ? { flowId } : undefined)
      .then(({ error }) => (error ? fail(error) : { ok: true }));
    codeExchanges.set(code, exchange);
  }
  return exchange;
}

// E-posta şablonu {{ .TokenHash }} ile özelleştirilmişse link token_hash + type taşır.
export async function verifyEmailOtp(tokenHash: string, type: EmailOtpType): Promise<AuthResult> {
  const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
  return error ? fail(error) : { ok: true };
}
