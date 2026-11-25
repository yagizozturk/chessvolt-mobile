import { STOCKFISH_LOADER_SOURCE } from "@/engine/webview/stockfish-loader-source";

// ================================================================================================
// Gizli WebView'da açılan motor sayfası. Web'in Stockfish 19 lite (tek thread) yükleyicisi, web'deki gibi bir
// Worker'da çalışır. WKWebView'da yerel .wasm yüklemenin sorunları ve buradaki çözüm:
//   - file:// URL'leri fetch() ile okunamıyor, WebAssembly.instantiateStreaming doğru MIME tipi istiyor ve
//     file:// sayfadan Worker oluşturulamıyor (origin "null").
//   - Çözüm: hiçbir dosya URL ile yüklenmez. WASM baytları uygulama paketindeki asset'ten okunup (base64)
//     sayfaya gömülür; yükleyici Blob URL'li bir Worker'da çalışır. Worker içinde fetch, sayfadan gelen
//     baytları "application/wasm" Response olarak döner; instantiateStreaming de baytları
//     WebAssembly.instantiate ile derler (streaming desteğine ve MIME'a bağlı kalmaz).
//   - Sayfa https://localhost/ baseUrl'iyle yüklenir (Blob ve Worker için gerçek bir origin); ağ isteği yok.
// Sayfa → RN mesajları JSON: ready, wasm-ready, line, error, log.
// ================================================================================================

export const ENGINE_PAGE_BASE_URL = "https://localhost/";

// Worker'da yükleyiciden ÖNCE çalışır. addEventListener ile kaydolduğu için yükleyicinin onmessage'ından önce
// çağrılır ve kendi mesajını (WASM baytları) stopImmediatePropagation ile ondan saklar.
const WORKER_PRELUDE = `
(function () {
  var resolveWasm;
  var wasmBytes = new Promise(function (resolve) { resolveWasm = resolve; });

  self.addEventListener("message", function (event) {
    var data = event.data;
    if (data && data.__wasm) {
      event.stopImmediatePropagation();
      resolveWasm(data.__wasm);
    }
  });

  self.fetch = function () {
    return wasmBytes.then(function (buffer) {
      return new Response(buffer, { status: 200, headers: { "Content-Type": "application/wasm" } });
    });
  };

  WebAssembly.instantiateStreaming = function (source, imports) {
    var startedAt = Date.now();
    return Promise.resolve(source)
      .then(function (response) { return response.arrayBuffer(); })
      .then(function (buffer) { return WebAssembly.instantiate(buffer, imports); })
      .then(function (result) {
        self.postMessage({ __wasmReady: Date.now() - startedAt });
        return result;
      });
  };
})();
`;

const PAGE_SCRIPT = `
(function () {
  function send(message) { window.ReactNativeWebView.postMessage(JSON.stringify(message)); }
  window.onerror = function (message) { send({ type: "log", text: "page error: " + message }); };
  var startedAt = Date.now();
  try {
    var binary = atob(window.__SF_WASM_BASE64);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    window.__SF_WASM_BASE64 = null;
    var decodeMs = Date.now() - startedAt;

    var blob = new Blob([window.__SF_PRELUDE, "\\n", window.__SF_LOADER], { type: "application/javascript" });
    var worker = new Worker(URL.createObjectURL(blob) + "#stockfish.wasm");
    worker.onmessage = function (event) {
      var data = event.data;
      if (data && typeof data === "object") {
        if ("__wasmReady" in data) {
          send({ type: "wasm-ready", compileMs: data.__wasmReady, sincePageStartMs: Date.now() - startedAt });
        }
        return;
      }
      send({ type: "line", line: String(data) });
    };
    worker.onerror = function (event) { send({ type: "error", message: "worker error: " + (event.message || "unknown") }); };
    worker.postMessage({ __wasm: bytes.buffer }, [bytes.buffer]);

    window.__sf = { command: function (command) { worker.postMessage(command); } };
    send({ type: "ready", decodeMs: decodeMs, wasmBytes: binary.length });
  } catch (error) {
    send({ type: "error", message: String((error && error.message) || error) });
  }
})();
`;

/** JSON metni <script> içine güvenle koyar ("</script>" dizisi HTML'i bölmesin). */
function scriptLiteral(value: string): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function buildEnginePage(wasmBase64: string): string {
  return [
    '<!doctype html><html><head><meta charset="utf-8"></head><body><script>',
    `window.__SF_WASM_BASE64 = "${wasmBase64}";`,
    `window.__SF_PRELUDE = ${scriptLiteral(WORKER_PRELUDE)};`,
    `window.__SF_LOADER = ${scriptLiteral(STOCKFISH_LOADER_SOURCE)};`,
    PAGE_SCRIPT,
    "</script></body></html>",
  ].join("\n");
}
