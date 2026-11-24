# ChessVolt Mobile — Prototip 01

Expo SDK 55 + React Native + TypeScript + react-native-chessboard 0.2.0 + chess.js.

## Çalıştırma

Node.js 22 LTS önerilir. Klasörü açıp:

```bash
npm ci
npm run typecheck
npm run ios
```

`npm run ios`, macOS ve kurulu Xcode/iOS Simulator gerektirir. Android için Android Studio, Android SDK ve açık emülatör veya bağlı cihazla `npm run android` kullanın.

İlk yerel derlemeden sonra Metro için `npm start` yeterlidir. Bu proje SDK 55'e sabittir; telefonunuzdaki güncel Expo Go farklı SDK kullanıyorsa yerel iOS/Android derlemesini kullanın.

Kurulum internet gerektirir. Skia'nın kurulum betiği GitHub'dan native dosyalar indirir. Normal kurulumda `--ignore-scripts` kullanmayın.

## Ekran

- Gerçek native satranç tahtası; dokunma ve sürükleme.
- Aynı cihazda iki tarafı oynama; hamle geçerliliği, rok, geçerken alma ve terfi kütüphane tarafından yönetilir.
- Hamle listesi, sıra/şah/mat/beraberlik durumu.
- Art arda geri alma, tahtayı çevirme ve sıfırlama.
- Seçilebilir FEN ve PGN metni.

## Dosyalar ve veri akışı

- `App.tsx`: ekran ve oyun controller'ı; kalıcı Chess örneği gerçek hamle geçmişinin sahibidir.
- `src/components/VoltBoard.tsx`: tahta paketini saran bileşen.
- `src/game.ts`: arayüzden bağımsız oyun durumu ve hamle yazımı.

Kullanıcı hamlesi tahtada işlenir, `onMove` üzerinden controller'ın Chess örneğine aktarılır. Geri alma ve sıfırlamada controller güncellenip tahta FEN ile eşitlenir. Hamleden sonra sürekli `fen` prop'u güncellenmez.

Paket 0.2.0 kaynak kodunda `undo()` FEN yeniden yüklediğinden kendi geçmişini temizliyor. Prototip bu metodu kullanmaz; controller'da `game.undo()` ve ardından `resetBoard(game.fen())` çağırır. Hamle listesi ve üç tekrar hesabı controller'ın geçmişinden gelir.

İlk sürümde bot, Stockfish, oturum açma, kalıcı kayıt, dersler ve ok çizimi yok. Sonraki adım: bir FEN'den açılan tek bulmaca, doğru hamle kontrolü ve otomatik rakip cevabı.

## Doğrulama

TypeScript kontrolü ve controller üzerinde art arda geri alma, FEN eşitliği, mat/geri alma, üç tekrar ve hamle numaraları kontrol edildi.

Expo SDK bağımlılık eşleştirmesi yerel SDK manifestiyle geçti. Metro ile iOS ve Android JavaScript/Hermes paketleri başarıyla üretildi.

Native simülatör/cihaz çalıştırma testi yapılmadı. Bu ortamda Skia native dosyalarının GitHub'dan indirilmesi ağ sınırına takıldı; yalnızca JavaScript doğrulaması için bağımlılıklar betikler atlanarak yüklendi. İndirilen projede normal `npm ci` kullanın.

## Kaynaklar

- https://github.com/enzomanuelmangano/react-native-chessboard
- https://www.npmjs.com/package/react-native-chessboard/v/0.2.0
- https://docs.expo.dev/versions/v55.0.0/sdk/skia/
- https://docs.expo.dev/versions/v55.0.0/sdk/reanimated/
- https://jhlywa.github.io/chess.js/
