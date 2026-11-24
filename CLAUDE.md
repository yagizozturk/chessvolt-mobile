# CLAUDE.md — ChessVolt Mobile

Bu dosya mobil reposunun köküne konacak. Claude her oturumda bunu okur.

## Proje
ChessVolt'un (https://www.chessvolt.com) iOS/Android uygulaması. v1.0 kapsamı: giriş, onboarding, profil, oyun analizi (chess.com/lichess), Volt Tracker (sadece oyun hataları). Plan ve görevler: `MIGRATION_PLAN.md`. Bir işe başlamadan önce ilgili fazı oku, bitirince checkbox'ı işaretle.

## Web reposu
- Web reposu (`yagizozturk/chessvolt.com`) **tek doğruluk kaynağıdır**: iş mantığı, veritabanı ve yetkilendirme orada.
- Oturuma ek klasör olarak eklenir: `claude --add-dir ../chessvolt.com`
- **Web reposunu sadece oku. Orada dosya değiştirme, commit atma.** Web'deki işleri web projesinin kendi agent'ı yapar. Bir API eksiği bulursan dur, raporla ve gereken route'un taslağını öner.
- **API referansı:** `../chessvolt.com/docs/mobile-api.md`. Endpoint'ler, tipler ve akışlar için önce buraya bak.
- Bir ekranı yaparken web'deki karşılığını (`app/(dashboard)/...`, `features/...`) referans al.

## Teknoloji
- Expo (SDK güncel), Expo Router, TypeScript (strict), React 19, New Architecture
- Development Build (Expo Go **değil**, native modüller var)
- Tahta: `react-native-chessboard` v2 (Skia 2, Reanimated 4, Gesture Handler)
- Satranç mantığı: `chess.js`
- State: Zustand
- Auth: `@supabase/supabase-js`, oturum güvenli kalıcı depolamada
- Motor: cihazda native Stockfish (`AnalysisEngine` arayüzü). Sunucu oyun analizi yapmaz.

## Mimari kurallar
1. **Mobil veritabanına doğrudan erişmez.** Tüm veri web'in `/http/...` route'larından gelir. Supabase client yalnızca giriş/çıkış/oturum yenileme içindir.
2. Her istek `Authorization: Bearer <access_token>` gönderir. Yanıt formatı: `{ success, data?, error? }`. `401` → bir kez refresh + tekrar; yine `401` ise çıkış.
3. Base URL `www` host'u ve sonda `/` yok (yönlendirmeler `Authorization` header'ını düşürebilir).
4. `src/shared/` ve `src/api/types/` web'den **kopyalanmış** koddur. Mobil için değiştirme; değişiklik gerekiyorsa önce web'de yapılmalı. Her kopyalanan dosyanın başında web'deki kaynak yolu yorum olarak dursun.
5. Motor her zaman `AnalysisEngine` arayüzü üzerinden çağrılır; ekranlar hangi motorun çalıştığını bilmez.
6. Rating'i mobil değiştirmez; sadece gösterir (sunucu yönetir).
7. Gizli anahtar koda yazılmaz. Sadece `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, `EXPO_PUBLIC_API_BASE_URL` istemcide olabilir. `.env` git'e girmez.

## Klasör yapısı (hedef)
```
app/                 # Expo Router: (auth), onboarding, (tabs)/analysis, (tabs)/tracker, (tabs)/profile
src/features/        # özellik bazlı: auth, onboarding, profile, game-analysis, volt-tracker
src/components/      # ortak UI (board, buttons, cards)
src/engine/          # AnalysisEngine ve native Stockfish implementasyonu
src/api/             # API istemcisi, endpoint fonksiyonları, types/ (web'den kopya)
src/shared/          # web'den kopyalanan saf kod (değiştirme)
src/theme/           # renkler (web'deki oklch → hex), tipografi
```
Web'deki `features/<x>/{components,hooks,services,types,utilities}` düzenine benzer tut.

## Kod stili
- Web reposundaki Prettier ayarları (`.prettierrc`) ve import sıralaması kullanılır.
- Bileşen dosyaları kebab-case (`mistake-stepper.tsx`), bileşen adları PascalCase.
- Açıklayıcı yorumlar Türkçe olabilir (web reposuyla aynı).
- `any` kullanma; API yanıtlarını tiple.

## Çalışma şekli
- Her görevde önce kısa bir plan çıkar, onay al, sonra uygula.
- Küçük, tek amaçlı değişiklikler; her mantıklı adım ayrı commit (sadece bu repoda).
- Native paket eklemek, mimariyi değiştirmek ya da `src/shared/`'a dokunmak gerekiyorsa önce sor.
- Değişiklikten sonra `npx tsc --noEmit` ve lint çalıştır.
- Ekranlar web'deki karşılığına görsel olarak benzemeli; emin değilsen ekran görüntüsü iste.

## Kapsam dışı (v1.0)
Puzzle'lar, açılışlar, çalışmalar (studies), blog, admin, TTS/sesli koç, tahtada ok çizimi.
