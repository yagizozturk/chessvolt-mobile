# ChessVolt Mobile

ChessVolt'un (https://www.chessvolt.com) iOS/Android uygulaması. Expo SDK 55, Expo Router, TypeScript (strict),
New Architecture, development build (Expo Go ile çalışmaz).

Mimari kurallar ve klasör yapısı: [CLAUDE.md](CLAUDE.md). Fazlar: [MIGRATION_PLAN.md](MIGRATION_PLAN.md).
API referansı: web reposundaki `docs/mobile-api.md`.

## Kurulum

Node.js 22 LTS, Xcode (iOS), Android Studio + Android SDK (Android).

```bash
npm ci
cp .env.example .env    # üç değeri doldur
npx expo prebuild --clean   # ios/ ve android/ üretir (gitignore'da)
npm run ios             # ya da: npm run android
```

İlk native derlemeden sonra JS değişiklikleri için `npm start` yeterlidir. Yeni bir native paket eklenince ya da
`app.json` değişince tekrar `npx expo prebuild --clean` ve native derleme gerekir.

Kurulum internet gerektirir: Skia'nın kurulum betiği GitHub'dan native dosyalar indirir. `--ignore-scripts`
kullanmayın.

### Ortam değişkenleri

| Değişken                        | Değer                                                                       |
| ------------------------------- | --------------------------------------------------------------------------- |
| `EXPO_PUBLIC_SUPABASE_URL`      | Web'deki `NEXT_PUBLIC_SUPABASE_URL`                                         |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Web'deki `NEXT_PUBLIC_SUPABASE_ANON_KEY`                                    |
| `EXPO_PUBLIC_API_BASE_URL`      | `https://www.chessvolt.com` (www, sonda `/` yok) ya da `http://<LAN-IP>:3000` |

Başka gizli anahtar istemciye konmaz. `.env` git'e girmez.

## Komutlar

| Komut                | Ne yapar                                                                 |
| -------------------- | ------------------------------------------------------------------------ |
| `npm run typecheck`  | `tsc --noEmit`                                                           |
| `npm run lint`       | ESLint (Expo config + Prettier uyumu)                                    |
| `npm run format`     | Prettier (web'in import sıralaması, 120 karakter)                        |
| `npm run colors`     | Web'in `app/globals.css` renklerini hex'e çevirip `src/theme/colors.ts`'e yazar |

## Akış

- Oturum yok → `(auth)`: login, signup, forgot-password
- Oturum var, `onboardingCompleted === false` → `onboarding`
- Şifre sıfırlama linkiyle gelen oturum → `reset-password`
- Aksi halde → `(tabs)`: Analyze, Volt Tracker, Profile

Yönlendirme `app/_layout.tsx` içindeki `Stack.Protected` guard'larıyla yapılır
(`src/features/auth/utilities/get-app-route-state.ts`). E-posta onayı, şifre sıfırlama ve Google dönüşleri
`chessvolt://auth/callback` adresine gelir.

## Notlar

- Font: Outfit (web ile aynı), `src/theme/fonts.ts`. `Text` bileşeni `fontWeight` değerini Outfit ailesine çevirir.
- Tema: web gibi koyuya kilitli (`app.json` → `userInterfaceStyle: "dark"`). Açık palet `src/theme/colors.ts`'de hazır.
- lucide ikonları tek tek import edilir (`lucide-react-native/icons/<ad>`); barrel import lint'te yasak, çünkü Metro
  tree-shaking yapmıyor.
- Tahta prototipi (react-native-chessboard 0.2.0) geliştirme modunda Profil → "Developer: open board sandbox"
  altında duruyor. Faz 2'de oyun analizi ekranına taşınacak.
