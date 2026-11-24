import { createClient } from "@supabase/supabase-js";
import "react-native-url-polyfill/auto";

import { getSupabaseConfig } from "@/config/env";
import { largeSecureStore } from "@/features/auth/utilities/large-secure-store";

// ================================================================================================
// Supabase SADECE giriş, çıkış ve oturum için (CLAUDE.md kural 1). Veri her zaman /http/... API'sinden.
// flowType "pkce": OAuth ve e-posta linkleri chessvolt://auth/callback?code=... olarak döner.
// ================================================================================================
const { url, anonKey } = getSupabaseConfig();

export const supabase = createClient(url, anonKey, {
  auth: {
    storage: largeSecureStore,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    flowType: "pkce",
  },
});
