import { AUTH_CALLBACK_URL } from "@/features/auth/constants/auth-redirects";
import type { AuthResult } from "@/features/auth/services/auth-actions";
import { supabase } from "@/features/auth/services/supabase-client";

// ================================================================================================
// Şifre sıfırlama (web: forgot-password-form.tsx, update-password-form.tsx).
// Link chessvolt://auth/callback?code=... olarak döner; PKCE verifier bu cihazda saklandığı için
// link aynı telefonda açılmalıdır (v1.0 kısıtı).
// ================================================================================================
export async function sendPasswordResetEmail(email: string): Promise<AuthResult> {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: AUTH_CALLBACK_URL });
  return error ? { ok: false, error: error.message } : { ok: true };
}

// Web gibi: yeni şifre kaydedilince çıkış yapılır, kullanıcı yeni şifresiyle girer.
export async function updatePasswordAndSignOut(password: string): Promise<AuthResult> {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { ok: false, error: error.message };
  await supabase.auth.signOut({ scope: "local" });
  return { ok: true };
}
