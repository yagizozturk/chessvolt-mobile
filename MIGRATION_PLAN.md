# ChessVolt Mobile — Geçiş Planı (v1.0)

> Durum: Faz 0–3 main'de, uygulama gerçek iPhone'da çalışıyor. Faz 4 (iOS mağaza hazırlığı) kodu main'de; hesap işleri ve GPL kararı bekliyor · Son güncelleme: 30 Kasım 2026
> Web reposu: `yagizozturk/chessvolt.com` (Next.js 16, Supabase, Zustand, chess.js)
> Mobil reposu: oluşturuldu (içinde basit bir tahta var)
> API referansı: web reposunda `docs/mobile-api.md`

## 1. Alınan kararlar

| Konu | Karar |
|---|---|
| Framework | Expo (Development Build, New Architecture). Native modüller yüzünden **Expo Go kullanılamaz**. |
| Repo yapısı | Ayrı mobil repo. Monorepo yok. Mobil agent web reposunu `--add-dir ../chessvolt.com` ile **sadece okumak için** görür. |
| Web değişiklikleri | Web reposundaki değişiklikleri web projesindeki agent yapar. Mobil agent web'e dokunmaz, eksik bulursa raporlar. |
| Veri erişimi | Mobil **sadece web'in API route'larıyla** (`/http/...`) konuşur. Supabase yalnızca auth/oturum için kullanılır. İş mantığı web'de kalır. |
| Paylaşılan kod | Saf TS modülleri mobile **kopyalanır**: `lib/chess/*`, `components/calculator/*/*.ts`, ilgili tipler, `get-critical-moments`, `lib/engine/parse-engine.ts`, `lib/engine/engine-score.ts`. |
| Tahta | `react-native-chessboard` (enzomanuelmangano) v2: Skia 2 + Reanimated 4 + Gesture Handler. Ok desteği yok; v1.0'da gerekmiyor. |
| Analiz motoru | **Stockfish cihazda, gizli bir WebView'da: web'in Stockfish 19 lite (tek thread) WASM'ı**, uygulama paketinden. Native aday (dawikk-stockfish) kullanılmıyor: WebView web'le birebir aynı sonucu veriyor, simülatörde native'den yavaş değil, uygulamaya ~2 MB ekliyor, 94 MB ağ indirmesi ve yama gerektirmiyor (spike: `spike/engine`, `docs/engine-spike.md`). Sunucu oyun analizi yapmıyor: chess-api.com yolu web'den kaldırıldı. Sonuç `POST /http/game-analysis/analyze-game/stockfish` ile kaydedilir. |
| Rating | Sunucu tek yazar. Sadece puzzle denemeleri rating'i değiştirir; oyun hataları değiştirmez. Mobilde rating sadece gösterilir. |
| Volt Coach | v1.0'da sadece yazılı. TTS yok. |
| v1.0 kapsamı | Giriş + Onboarding + Profil + **Oyun Analizi** + **Volt Tracker (sadece oyun hataları)** |
| Sonraki sürümler | v1.1 Puzzle'lar · v1.2 Açılışlar (ok katmanı + hamle değerlendirmesi) · TTS |

## 2. Fazlar

### Faz 0 — Web backend hazırlığı ✅ (main'de)
- [x] `requireAuth()` / `getOptionalAuth()` Bearer token kabul ediyor; RLS kullanıcı bağlamında çalışıyor.
- [x] `PATCH /http/profile/username`, `PATCH /http/profile/platform-usernames`
- [x] `POST /http/onboarding/complete` (başlangıç rating'i burada ayarlanıyor; ayrı bir rating route'u yok)
- [x] `POST /http/favorites/toggle`
- [x] `GET /http/profile`, `GET /http/game-analysis/[id]`, `GET /http/volt-tracker`
- [x] `DELETE /http/account` + kullanıcı tablolarında `ON DELETE CASCADE` migration'ı; admin hesapları 403. Web profil sayfasına "Hesabı sil" butonu eklendi.
- [x] `docs/mobile-api.md`
- Ek iş (PR bekliyor): `feature/api-hardening` (sahiplik/girdi kontrolleri, testler, migration baseline, chess-api kaldırma, Supabase tipleri) ve `feature/rating-server-authority` (rating/onboarding/attempt yazımı sadece sunucuda).
- [x] **Yayın:** (a) ve (b) `main`'e merge edildi (24 Kasım). Prod migration'ları uygulandı: `140000` → `160000` → `165000` → `170000` (baseline çalıştırılmadı). `SUPABASE_SERVICE_ROLE_KEY` prod'da tanımlı.

### Faz 1 — İskelet + Giriş + Onboarding + Profil (mobil repo)
Prompt: `claude/prompts/faz-1-mobile-agent.md`
- [x] Mevcut projenin incelenmesi (Expo/SDK/New Arch/dev build/tahta kütüphanesi).
- [x] Expo Router iskeleti: `(auth)`, `onboarding`, `(tabs)` (Analysis, Tracker, Profile).
- [x] Tema: web'deki `oklch` renkleri hex'e çevrilerek, açık/koyu. (Uygulama web gibi koyuya kilitli; `npm run colors`.)
- [x] API istemcisi: Bearer, 401'de bir kez refresh + tekrar, `ApiResponse<T>`, tipler `src/api/types`.
- [x] Supabase auth: e-posta/şifre, şifre sıfırlama (deep link), Google, **Sign in with Apple**. _(kod hazır; cihazda test bekliyor)_
- [x] Onboarding (web'deki `features/onboarding` ile aynı adımlar). _(kod hazır; cihazda test bekliyor)_
- [x] Profil: ad, platform kullanıcı adları, rating gösterimi, ses ayarı (cihazda), çıkış, **hesap silme**. _(kod hazır; cihazda test bekliyor)_
- **Bitti sayılır:** Gerçek cihazda kayıt/giriş, onboarding ve profil düzenleme çalışıyor; değişiklikler web'de görünüyor.

### Faz 2 — Oyun Analizi
**2a. Motor spike'ı (önce bu, en büyük risk):**
- [ ] Aday native paketleri dev build'de dene: `dawikk-stockfish` (iOS+Android, SF17, MultiPV) ve `@uzigogetta/react-native-stockfish-jsi` (JSI, iOS+Android).
- [x] Kriterler: iOS ve Android'de çalışıyor mu · MultiPV var mı · orta seviye bir Android telefonda 40 hamlelik bir oyunun tam analiz süresi · uygulama boyutuna etkisi (NNUE dosyaları) · bakım durumu. _(Simülatör ölçümleri ve boyut spike raporunda. Orta seviye Android'de süre ölçümü Faz 4 öncesi toplu cihaz testinde.)_
- [x] **Lisans kontrolü:** Stockfish GPLv3 (bkz. Riskler). _(Durum tespiti spike raporu Bölüm 8'de; hukuki görüş yayın öncesi alınacak, Riskler 1.)_
- [x] Karar: hazır native paket / kendi Expo modülümüz (Stockfish C++ + Expo Modules) / son çare olarak sunucu tarafı Stockfish (web'de yeni iş, ayrı karar). _(**WebView + web'in WASM'ı**; native paket yok. Bkz. Alınan kararlar.)_

**2b. Ekranlar:**
- [x] `AnalysisEngine` arayüzü + WebView implementasyonu (`src/engine/`). Ekranlar motoru bilmez; ileride motor değişirse ekranlar etkilenmez.
- [x] `analyze-pgn-with-stockfish.ts` algoritmasını mobile taşı (scan / verify / alternative). _(Ayarlar web'le aynı; birim testleri sahte motorla.)_
- [x] Analiz ilerleme göstergesi + iptal; uygulama arka plana geçerse davranış. _(Hamle X / Y, kalan süre tahmini; arka planda arama durur, dönünce kaldığı yerden sürer; WebView kapanırsa mesaj + tekrar başlat.)_
- [x] Oyun listesi: chess.com ve lichess (kullanıcı adları profilden).
- [x] Önce `GET /http/game-analysis/{gameId}`; `null` ise cihazda analiz → `POST /http/game-analysis/analyze-game/stockfish` (`username` her zaman gönderilir).
- [x] Tahta entegrasyonu (react-native-chessboard): oyuncu rengine göre yön, highlight, terfi. _(+ hamle sesleri ve hafif titreşim)_
- [x] Hata çözme ekranı (`game-analysis-controller.tsx` referans): stepper, ipucu (`MAX_HINT_COUNT`), `alternativeUci` kabulü, doğru/yanlış geri bildirimi, streak, tamamlama diyaloğu, attempt akışı, favori butonu.
- [x] Yazılı Volt Coach kartı.
- **Bitti sayılır:** chess.com/lichess oyunumu seçip cihazda analiz ettirip hatalarımı çözebiliyorum; web'de de aynı analiz görünüyor. _(iOS simülatöründe doğrulandı; gerçek cihaz testi bekliyor.)_

### Faz 3 — Volt Tracker
- [x] `GET /http/volt-tracker?type=mistake`: liste, arama, sıralama, görünüm filtreleri. _(Görünüm filtresi sadece kategoriler arasında geçiş yaptığı ve v1.0'da tek kategori olduğu için yok.)_
- [x] Volt skorları (yanıttaki `volt` alanı; hesaplayıcı kopyası gerekmedi).
- [x] Bir hataya tıklayınca tekrar çözme ekranı (Faz 2'deki bileşen); attempt akışı `mobile-api.md` → "Practicing a mistake".
- [x] Puzzle/açılış sekmeleri gizli ya da "yakında". _(Gizli.)_

### Faz 4 — Mağaza (iOS; Android sonra)
- [x] İkon, splash, uygulama adı, bundle id. _(Web logosu: sarı Zap, koyu zemin. Sürüm 1.0.0, sadece iPhone, sadece dikey.)_
- [x] Mağaza öncesi kod kontrolü: debug kodu yok, spike kodu sızmamış, error boundary, bağlantı yokken anlaşılır mesajlar.
- [x] Gizlilik politikası URL'i (`/privacy`), destek URL'i (`/contact`), App Store gizlilik etiketleri, privacy manifest, şifreleme beyanı (`docs/app-store.md`).
- [ ] Google Play Data Safety formu. _(Android ile birlikte.)_
- [x] EAS profilleri (development, preview, production) ve submit yapılandırması. _(Hesap işleri: `eas init`, env değişkenleri, App Store Connect kaydı; README → Yayın.)_
- [ ] TestFlight ve Google Play iç test.
- [ ] Sentry. _(Ertelendi; adımlar `docs/app-store.md` ve final raporda.)_ Analytics v1.0'da yok.
- [x] Apple inceleme notları ve demo hesap hazırlığı (`docs/app-store.md`). _(Hesabın kendisi açılacak.)_
- [x] Hakkında / açık kaynak lisansları ekranı (Profil → About).
- [x] Hesap silmede Apple token iptali (mobil tarafı). _(Apple kimliği olan hesaplar silmeden hemen önce `appleAuthorizationCode` gönderir; `apple_reauth_required` gelirse yeniden yetkilendirip tekrar dener.)_
- [x] Web'in Faz 4 API değişiklikleri: `ApiResponse.code`, toplu `GET /http/game-analysis/analyzed`, hata kayıtlarında gerçek platform (`source`).
- [x] Stockfish GPL kararı (`docs/app-store.md` → License status). _(Seçenek 1: mobil repo GPL-3.0-or-later, `LICENSE`; uygulamada "Source code" bağlantısı. Kalan: repoyu public yapmak, ses efektlerinin lisansını teyit etmek.)_

## 3. Riskler ve açık sorular
1. **Stockfish GPLv3 lisansı:** Stockfish'i uygulamanın içine gömüp dağıtmak, GPL kapsamında uygulamanın kaynak kodunu da açma yükümlülüğü doğurabilir. Stockfish ekibi bu konuda geçmişte hukuki adım attı. Yayından önce netleştirilmeli. Durum ve seçenekler: `docs/app-store.md` → License status. Uygulama içi lisans bildirimleri ve kaynak bağlantıları hazır.
2. **Yedek motor yok.** chess-api.com yolu kaldırıldı. Motor WebView'da; sistem WebView'ı kapatırsa analiz tekrar başlatılır. Gerekirse seçenekler: native Stockfish (lite ağ için stockfish.js kaynağını derlemek, ~3–5 gün) ya da sunucu tarafı Stockfish.
3. ~~**Native Stockfish paketleri genç ve küçük projeler.**~~ WebView seçildiği için native paket kullanılmıyor.
4. **Analiz süresi ve pil:** Web ayarları (depth 14/20, 3–8 sn) telefonda uzun sürebilir. Simülatörde (Mac işlemcisi) 27 hamlelik oyun yaklaşık yarım dakika; orta seviye Android'de ölçülmedi (Faz 4 öncesi cihaz testi). Analiz arka planda ilerlemez (iOS süreci askıya alır).
5. **Web ile tutarlılık:** Kopyalanan saf modüller web'de değişirse mobil geride kalır. Kopyalanan dosyaların başında kaynak yolu tutulur.
6. **Yeni migration'lar:** Web'de ileride eklenen migration'lar prod'a elle uygulanıyor; kod deploy'u ile migration arasında kopukluk olursa canlı site bozulabilir. Sıra: önce migration, sonra kod.
