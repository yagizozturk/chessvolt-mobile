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
| `npm test`           | Jest (jest-expo): motor, analiz algoritması (sahte motorla) ve lisans ekranı testleri |
| `npm run engine:copy` | Web'in `public/stockfish/` dosyalarını (Stockfish 19 lite WASM + yükleyici) uygulamaya kopyalar |
| `npm run licenses`   | Profil → About → Open-source licenses listesini `node_modules`'tan yeniden üretir (bağımlılık değişince) |

## Akış

- Oturum yok → `(auth)`: login, signup, forgot-password
- Oturum var, `onboardingCompleted === false` → `onboarding`
- Şifre sıfırlama linkiyle gelen oturum → `reset-password`
- Aksi halde → `(tabs)`: Analyze, Volt Tracker, Profile
- Oyun analizi ve hata çözme: `game-analysis/[gameId]` (`?mistakeId=` o hatayla başlar, `?from=tracker`)

Yönlendirme `app/_layout.tsx` içindeki `Stack.Protected` guard'larıyla yapılır
(`src/features/auth/utilities/get-app-route-state.ts`). E-posta onayı, şifre sıfırlama ve Google dönüşleri
`chessvolt://auth/callback` adresine gelir.

## Notlar

- Font: Outfit (web ile aynı), `src/theme/fonts.ts`. `Text` bileşeni `fontWeight` değerini Outfit ailesine çevirir.
- Tema: web gibi koyuya kilitli (`app.json` → `userInterfaceStyle: "dark"`). Açık palet `src/theme/colors.ts`'de hazır.
- lucide ikonları tek tek import edilir (`lucide-react-native/icons/<ad>`); barrel import lint'te yasak, çünkü Metro
  tree-shaking yapmıyor.
- Tahta: `src/components/board/volt-board.tsx` (react-native-chessboard; paket sınırı bu dosya). Oklar v1.0'da yok;
  ipucu ve oynanan hamle kareler boyanarak gösterilir.

## Analiz motoru

Web'in Stockfish 19 lite (tek thread) WASM'ı, gizli bir WebView'da (`src/engine/`). Dosyalar uygulama paketinden
yüklenir, internetten değil; web'deki dosyalar değişirse `npm run engine:copy`. Ekranlar motoru sadece
`AnalysisEngine` arayüzüyle kullanır. Analiz algoritması ve ayarları web'le aynı
(`src/features/game-analysis/utilities/analyze-pgn-with-stockfish.ts`).

- Motor ilk analizde başlar (WebView o zaman yüklenir), analiz bitince ya da ekrandan çıkınca kapanır.
- Analiz sırasında ekran kapanmaz. Uygulama arka plana geçince arama durur; dönünce aynı pozisyon baştan aranır ve
  analiz kaldığı yerden sürer. Zaman aşımları sadece ön planda geçen süreyi sayar.
- Sistem WebView'ı kapatırsa analiz hata mesajıyla biter ve tekrar başlatılabilir.

Karar ve ölçümler: `spike/engine` branch'i, `docs/engine-spike.md`.

## Yayın (iOS)

Mağaza metinleri, gizlilik etiketleri, inceleme notları, ekran görüntüleri ve lisans durumu:
[docs/app-store.md](docs/app-store.md).

EAS profilleri (`eas.json`):

| Profil        | Ne için                                         | Dağıtım                     |
| ------------- | ----------------------------------------------- | --------------------------- |
| `development` | Geliştirme build'i (dev client, Metro'ya bağlanır) | internal (kayıtlı cihazlar) |
| `preview`     | TestFlight'ta iç test                           | store, build numarası artar |
| `production`  | App Store                                       | store, build numarası artar |

İlk kurulum (bir kez):

```bash
npm install -g eas-cli          # güncel sürüm
eas login
eas init                        # Expo projesi oluşturur, app.json'a extra.eas.projectId yazar (commit et)

# .env git'e girmediği için EXPO_PUBLIC_ değerleri EAS ortam değişkeni olarak tanımlanır
for ENV in development preview production; do
  eas env:create --environment $ENV --name EXPO_PUBLIC_SUPABASE_URL --value "https://<proje>.supabase.co" --visibility plaintext --non-interactive
  eas env:create --environment $ENV --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "<anon key>" --visibility sensitive --non-interactive
  eas env:create --environment $ENV --name EXPO_PUBLIC_API_BASE_URL --value "https://www.chessvolt.com" --visibility plaintext --non-interactive
done
```

Build ve gönderim:

```bash
eas build --platform ios --profile preview                   # TestFlight için
eas submit --platform ios --profile preview --latest          # son build'i App Store Connect'e yükler
eas build --platform ios --profile production --auto-submit  # mağaza sürümü
```

`eas submit`, `eas.json` → `submit.production.ios.ascAppId` değerini kullanır: App Store Connect'te uygulama
oluşturulunca "App Information → Apple ID" numarasını buraya yaz.

Motor dosyaları (`assets/engine/*.wasm`, `src/engine/webview/stockfish-loader-source.ts`) git'te olduğu için EAS
bulut build'i (temiz klon) onları pakete alır; web reposuna ihtiyaç duymaz.


## Lisans

Copyright (C) 2026 Yağız Öztürk

Bu uygulama özgür yazılımdır: [GNU General Public License](LICENSE) sürüm 3 ya da (isteğe bağlı olarak) daha sonraki
bir sürümün koşullarıyla yeniden dağıtılabilir ve değiştirilebilir. Hiçbir garanti verilmez; ayrıntılar için
[LICENSE](LICENSE).

Uygulama cihazda Stockfish (GPL-3.0) çalıştırır; bu yüzden kaynak kodu açıktır. Kullandığı diğer açık kaynak
bileşenler ve lisansları uygulamada Profil → About → Open-source licenses ekranındadır (`npm run licenses`).

Web reposu (`chessvolt.com`) bu lisansın kapsamında değildir; uygulama onunla yalnızca HTTP üzerinden konuşur.
