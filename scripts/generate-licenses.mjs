// Uygulama içi "Open-source licenses" ekranının verisini üretir:
//   src/features/about/constants/open-source-notices.ts
// Kaynaklar: package.json'daki çalışma zamanı bağımlılıkları (node_modules'taki LICENSE dosyaları),
// Stockfish (GPL-3.0, scripts/licenses/GPL-3.0.txt) ve Outfit fontu (OFL-1.1, scripts/licenses/Outfit-OFL-1.1.txt).
// Expo paketleri npm'de LICENSE dosyası taşımaz; hepsi tek bir "Expo SDK" girdisinde MIT olarak listelenir.
// Bağımlılık eklendikten ya da güncellendikten sonra: npm run licenses
import fs from "node:fs";
import path from "node:path";

const OUTPUT = "src/features/about/constants/open-source-notices.ts";
const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));

// Sadece geliştirme sırasında çalışan paketler (production build'de kod olarak yer almaz).
const DEV_ONLY = new Set(["expo-dev-client", "react-dom"]);

const MIT_TEXT = (copyright) => `MIT License

${copyright}

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;

function readPackage(name) {
  return JSON.parse(fs.readFileSync(path.join("node_modules", name, "package.json"), "utf8"));
}

function repositoryUrl(meta) {
  const repo = typeof meta.repository === "string" ? meta.repository : meta.repository?.url;
  if (!repo) return meta.homepage ?? null;
  return repo
    .replace(/^git\+/, "")
    .replace(/\.git$/, "")
    .replace(/^git:\/\//, "https://")
    .replace(/^github:/, "https://github.com/")
    .replace(/^([\w-]+\/[\w.-]+)$/, "https://github.com/$1");
}

function licenseText(name) {
  const dir = path.join("node_modules", name);
  const file = fs.readdirSync(dir).find((entry) => /^(licen[cs]e|copying)(\.(md|txt))?$/i.test(entry));
  return file ? fs.readFileSync(path.join(dir, file), "utf8").trim() : null;
}

const notices = [];
const expoPackages = [];

for (const name of Object.keys(pkg.dependencies).sort()) {
  if (DEV_ONLY.has(name)) continue;
  const meta = readPackage(name);
  if (name === "expo" || name.startsWith("expo-")) {
    expoPackages.push(name);
    continue;
  }
  const text = licenseText(name);
  if (!text) throw new Error(`${name}: no LICENSE file in node_modules; add it to this script by hand.`);
  notices.push({
    name,
    version: meta.version,
    license: meta.license,
    url: repositoryUrl(meta),
    text,
  });
}

notices.push({
  name: "Expo SDK",
  version: readPackage("expo").version,
  license: "MIT",
  url: "https://github.com/expo/expo",
  text: `Packages: ${expoPackages.join(", ")}\n\n${MIT_TEXT("Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)")}`,
});

notices.push({
  name: "Outfit font",
  version: "1.1",
  license: "OFL-1.1",
  url: "https://github.com/Outfitio/Outfit-Fonts",
  text: fs.readFileSync("scripts/licenses/Outfit-OFL-1.1.txt", "utf8").trim(),
});

notices.sort((a, b) => a.name.localeCompare(b.name));

const stockfish = {
  name: "Stockfish 19 (stockfish.js lite build)",
  license: "GPL-3.0",
  copyright: [
    "Stockfish.js 19 (c) 2026, Chess.com, LLC",
    "Based on Stockfish (c) T. Romstad, M. Costalba, J. Kiiski, G. Linscott and other contributors.",
    "Neural network by Chris Bao (sscg13).",
  ],
  sources: [
    { label: "Stockfish source code", url: "https://github.com/official-stockfish/Stockfish" },
    { label: "stockfish.js source code", url: "https://github.com/nmrugg/stockfish.js" },
  ],
  text: fs.readFileSync("scripts/licenses/GPL-3.0.txt", "utf8").trim(),
};

const source = `// OTOMATİK ÜRETİLDİ: scripts/generate-licenses.mjs. Elle düzenleme; npm run licenses ile yeniden üret.
// prettier-ignore
export type OpenSourceNotice = { name: string; version: string; license: string; url: string | null; text: string };

// prettier-ignore
export const STOCKFISH_NOTICE = ${JSON.stringify(stockfish, null, 2)} as const;

// prettier-ignore
export const OPEN_SOURCE_NOTICES: OpenSourceNotice[] = ${JSON.stringify(notices, null, 2)};
`;

fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
fs.writeFileSync(OUTPUT, source);
console.log(`${OUTPUT}: Stockfish + ${notices.length} notices`);
