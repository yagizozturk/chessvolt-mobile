// Web reposundaki Stockfish 19 lite (tek thread) dosyalarını uygulamaya kopyalar.
//   ../chessvolt.com/public/stockfish/stockfish-19-lite-single.wasm → assets/engine/ (uygulama paketine girer)
//   ../chessvolt.com/public/stockfish/stockfish-19-lite-single.js   → src/engine/webview/stockfish-loader-source.ts
// JS yükleyici WebView'da Blob worker olarak çalıştırıldığı için metin olarak gömülür. Web reposu değişmez.
// Kullanım: npm run engine:copy
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const WEB_DIR = "../chessvolt.com/public/stockfish";
const NAME = "stockfish-19-lite-single";

const js = fs.readFileSync(path.join(WEB_DIR, `${NAME}.js`), "utf8");
const wasm = fs.readFileSync(path.join(WEB_DIR, `${NAME}.wasm`));
const sha256 = (data) => createHash("sha256").update(data).digest("hex");

fs.mkdirSync("assets/engine", { recursive: true });
fs.writeFileSync(`assets/engine/${NAME}.wasm`, wasm);

const source = `// OTOMATİK ÜRETİLDİ: scripts/copy-stockfish-engine.mjs. Elle düzenleme; scripti tekrar çalıştır.
// Kaynak: chessvolt.com/public/stockfish/${NAME}.js (sha256 ${sha256(js)})
// WASM: assets/engine/${NAME}.wasm (sha256 ${sha256(wasm)}, ${wasm.length} bayt)
// Lisans: GPL-3.0 (dosyanın kendi başlığına bakın).
// prettier-ignore
export const STOCKFISH_LOADER_SOURCE = ${JSON.stringify(js)};

export const STOCKFISH_WASM_SHA256 = "${sha256(wasm)}";
export const STOCKFISH_WASM_BYTES = ${wasm.length};
`;

fs.writeFileSync("src/engine/webview/stockfish-loader-source.ts", source);
console.log(`ok: ${NAME}.js (${js.length} karakter), ${NAME}.wasm (${wasm.length} bayt)`);
