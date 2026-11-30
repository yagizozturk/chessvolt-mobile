import * as AppleAuthentication from "expo-apple-authentication";
import * as Crypto from "expo-crypto";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";

import { AUTH_CALLBACK_URL } from "@/features/auth/constants/auth-redirects";
import { exchangeAuthCode } from "@/features/auth/services/auth-actions";
import { supabase } from "@/features/auth/services/supabase-client";
import { getAuthErrorMessage } from "@/features/auth/utilities/get-auth-error-message";
import { setPendingDisplayName } from "@/features/profile/services/profile-service";

// "cancelled": kullanıcı vazgeçti; hata mesajı gösterilmez.
export type SocialAuthResult =
  { ok: true } | { ok: false; cancelled: true } | { ok: false; cancelled?: false; error: string };

function readParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

// ================================================================================================
// Google: web tabanlı OAuth (PKCE). Web'in kullandığı Supabase Google ayarı aynen kullanılır;
// sadece chessvolt://auth/callback redirect listesinde olmalı. Dönüşteki ?code= oturuma çevrilir.
// ================================================================================================
export async function signInWithGoogle(): Promise<SocialAuthResult> {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: AUTH_CALLBACK_URL, skipBrowserRedirect: true },
  });
  if (error || !data.url)
    return { ok: false, error: error ? getAuthErrorMessage(error) : "Could not start Google sign-in." };

  const result = await WebBrowser.openAuthSessionAsync(data.url, AUTH_CALLBACK_URL);
  if (result.type !== "success") return { ok: false, cancelled: true };

  const params = Linking.parse(result.url).queryParams ?? {};
  const oauthError = readParam(params.error_description) ?? readParam(params.error);
  if (oauthError) return { ok: false, error: oauthError };

  const code = readParam(params.code);
  if (!code) return { ok: false, error: "Google sign-in did not return a code. Please try again." };

  const exchange = await exchangeAuthCode(code, readParam(params.sb_flow_id));
  return exchange.ok ? { ok: true } : { ok: false, error: exchange.error };
}

// ================================================================================================
// Apple (sadece iOS): native Sign in with Apple + signInWithIdToken. Supabase'e ham nonce,
// Apple'a SHA-256'sı gönderilir. Apple adı sadece ilk girişte verir: hem auth metadata'sına yazılır
// hem de profil adı boşsa profil yüklenince PATCH /http/profile/username ile kaydedilir.
// ================================================================================================
export async function isAppleSignInAvailable(): Promise<boolean> {
  return AppleAuthentication.isAvailableAsync();
}

export async function signInWithApple(): Promise<SocialAuthResult> {
  const rawNonce = Crypto.randomUUID();
  const hashedNonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, rawNonce);

  let credential: AppleAuthentication.AppleAuthenticationCredential;
  try {
    credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
      nonce: hashedNonce,
    });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ERR_REQUEST_CANCELED") {
      return { ok: false, cancelled: true };
    }
    return { ok: false, error: "Could not sign in with Apple. Please try again." };
  }

  if (!credential.identityToken) return { ok: false, error: "Apple did not return an identity token." };

  const fullName = [credential.fullName?.givenName, credential.fullName?.familyName].filter(Boolean).join(" ");
  if (fullName) setPendingDisplayName(fullName);

  const { error } = await supabase.auth.signInWithIdToken({
    provider: "apple",
    token: credential.identityToken,
    nonce: rawNonce,
  });
  if (error) {
    setPendingDisplayName(null);
    return { ok: false, error: getAuthErrorMessage(error) };
  }

  if (fullName) await supabase.auth.updateUser({ data: { full_name: fullName } });
  return { ok: true };
}

// ================================================================================================
// Hesap silmeden hemen önce Apple'dan taze bir authorizationCode (mobile-api.md → Deleting the account).
// Kod tek kullanımlık ve 5 dakikada doluyor; bu yüzden sadece DELETE isteğinden hemen önce çağrılır.
// Kapsam istenmez: sunucu kodu sadece kullanıcının Apple token'larını iptal etmek için kullanır.
// ================================================================================================
export type AppleReauthorizationResult =
  | { ok: true; authorizationCode: string }
  | { ok: false; cancelled: true }
  | { ok: false; cancelled?: false; error: string };

const APPLE_REAUTH_ERROR = "Could not confirm your Apple ID. Please try again.";

export async function reauthorizeWithApple(): Promise<AppleReauthorizationResult> {
  if (!(await isAppleSignInAvailable())) {
    return {
      ok: false,
      error: "This account uses Sign in with Apple. Delete it from the ChessVolt app on an iPhone.",
    };
  }

  try {
    const credential = await AppleAuthentication.signInAsync({ requestedScopes: [] });
    if (!credential.authorizationCode) return { ok: false, error: APPLE_REAUTH_ERROR };
    return { ok: true, authorizationCode: credential.authorizationCode };
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ERR_REQUEST_CANCELED") {
      return { ok: false, cancelled: true };
    }
    return { ok: false, error: APPLE_REAUTH_ERROR };
  }
}
