#!/usr/bin/env node
// ================================================================================================
// Web'in tema renklerini (../chessvolt.com/app/globals.css → :root ve .dark) React Native için
// hex'e çevirip src/theme/colors.ts dosyasına yazar. React Native oklch() desteklemiyor.
//
// Kullanım: node scripts/convert-web-colors.mjs [path/to/globals.css]
// Web'de renkler değişince tekrar çalıştır; colors.ts elle düzenlenmez.
// ================================================================================================
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const cssPath = resolve(root, process.argv[2] ?? "../chessvolt.com/app/globals.css");
const outPath = resolve(root, "src/theme/colors.ts");

const css = readFileSync(cssPath, "utf8");

// Sadece renk değişkenleri alınır (radius, font vb. atlanır).
const COLOR_VALUE = /^(oklch\(.+\)|#[0-9a-fA-F]{3,8})$/;

function readBlock(selector) {
  const start = css.search(new RegExp(`^${selector.replace(".", "\\.")}\\s*\\{`, "m"));
  if (start === -1) throw new Error(`${selector} block not found in ${cssPath}`);
  const body = css.slice(css.indexOf("{", start) + 1, css.indexOf("\n}", start));
  const vars = {};
  for (const match of body.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) {
    const value = match[2].trim();
    if (COLOR_VALUE.test(value)) vars[match[1]] = value;
  }
  return vars;
}

function parseNumber(token) {
  return token.endsWith("%") ? parseFloat(token) / 100 : parseFloat(token);
}

// https://bottosson.github.io/posts/oklab/
function oklchToRgb(l, c, hDeg) {
  const h = (hDeg * Math.PI) / 180;
  const a = c * Math.cos(h);
  const b = c * Math.sin(h);

  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;

  const linear = [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];

  const outOfGamut = linear.some((v) => v < -0.0005 || v > 1.0005);
  const rgb = linear.map((v) => {
    const clamped = Math.min(1, Math.max(0, v));
    const encoded = clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * clamped ** (1 / 2.4) - 0.055;
    return Math.round(encoded * 255);
  });
  return { rgb, outOfGamut };
}

function toHex(value) {
  if (value.startsWith("#")) return { hex: value.toLowerCase(), outOfGamut: false };

  const [, inner] = value.match(/^oklch\((.+)\)$/);
  const [channels, alphaToken] = inner.split("/").map((s) => s.trim());
  const [l, c, h] = channels.split(/\s+/).map(parseNumber);
  const { rgb, outOfGamut } = oklchToRgb(l, c, h);
  const parts = rgb.map((n) => n.toString(16).padStart(2, "0"));
  if (alphaToken !== undefined) {
    parts.push(
      Math.round(parseNumber(alphaToken) * 255)
        .toString(16)
        .padStart(2, "0"),
    );
  }
  return { hex: `#${parts.join("")}`, outOfGamut };
}

function camelCase(name) {
  return name.replace(/-(\w)/g, (_, ch) => ch.toUpperCase());
}

const light = readBlock(":root");
const dark = readBlock(".dark");
const keys = [...new Set([...Object.keys(light), ...Object.keys(dark)])];

const warnings = [];

function renderPalette(name, vars, fallback) {
  const lines = keys.map((key) => {
    const source = vars[key] ?? fallback[key];
    if (!vars[key]) warnings.push(`${name}.${key} missing, used the other theme's value`);
    const { hex, outOfGamut } = toHex(source);
    if (outOfGamut) warnings.push(`${name}.${key} (${source}) is outside sRGB and was clipped`);
    return `  ${camelCase(key)}: "${hex}", // ${source}${outOfGamut ? " (sRGB dışı, kırpıldı)" : ""}`;
  });
  return `export const ${name}: ThemeColors = {\n${lines.join("\n")}\n};`;
}

const output = `// ================================================================================================
// OTOMATİK ÜRETİLDİ: scripts/convert-web-colors.mjs. Elle düzenleme; scripti tekrar çalıştır.
// Kaynak: chessvolt.com/app/globals.css (:root → lightColors, .dark → darkColors)
// ================================================================================================

export type ThemeColors = {
${keys.map((key) => `  ${camelCase(key)}: string;`).join("\n")}
};

${renderPalette("lightColors", light, dark)}

${renderPalette("darkColors", dark, light)}
`;

writeFileSync(outPath, output);
console.log(`Wrote ${keys.length} colors to ${outPath}`);
for (const warning of warnings) console.warn(`warning: ${warning}`);
