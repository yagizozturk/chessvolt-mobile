// Expo varsayılan Metro ayarı + Stockfish WASM dosyası asset olarak paketlenir (assets/engine/).
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push("wasm");

module.exports = config;
