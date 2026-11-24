import * as Linking from "expo-linking";

// chessvolt://auth/callback. Supabase → Authentication → URL Configuration → Redirect URLs listesinde olmalı.
export const AUTH_CALLBACK_URL = Linking.createURL("auth/callback");

// Web'deki sayfalar (uygulama içi tarayıcıda açılır).
export const TERMS_URL = "https://www.chessvolt.com/terms";
export const PRIVACY_URL = "https://www.chessvolt.com/privacy";
