// ================================================================================================
// İstemcide olabilecek tek değişkenler (CLAUDE.md kural 7). Expo bunları build sırasında koda
// gömer; bu yüzden process.env.EXPO_PUBLIC_* her zaman tam adıyla yazılmalı.
// ================================================================================================

function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`${name} is not set. Copy .env.example to .env, fill it in and restart Metro.`);
  }
  return value;
}

export function getSupabaseConfig(): { url: string; anonKey: string } {
  return {
    url: required("EXPO_PUBLIC_SUPABASE_URL", process.env.EXPO_PUBLIC_SUPABASE_URL),
    anonKey: required("EXPO_PUBLIC_SUPABASE_ANON_KEY", process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY),
  };
}

// Sondaki "/" kırpılır; apex host uyarı verir. Yönlendirmeler (apex → www, /path/ → /path)
// Authorization header'ını düşürebilir (mobile-api.md → Basics).
export function getApiBaseUrl(): string {
  const raw = required("EXPO_PUBLIC_API_BASE_URL", process.env.EXPO_PUBLIC_API_BASE_URL);
  const baseUrl = raw.replace(/\/+$/, "");

  if (__DEV__) {
    if (baseUrl !== raw) console.warn("EXPO_PUBLIC_API_BASE_URL should not end with '/'.");
    if (/^https?:\/\/chessvolt\.com(\/|$)/.test(baseUrl)) {
      console.warn("EXPO_PUBLIC_API_BASE_URL should use https://www.chessvolt.com (apex redirects drop auth).");
    }
  }
  return baseUrl;
}
