import { Asset } from "expo-asset";
import { File } from "expo-file-system";

import { appStateActivity } from "@/engine/app-activity";
import { EngineError, throwIfAborted } from "@/engine/engine-error";
import { startForegroundTimer } from "@/engine/foreground-timer";
import type { AppActivity, UciTransport } from "@/engine/types";
import { buildEnginePage } from "@/engine/webview/engine-page";

import STOCKFISH_WASM from "../../../assets/engine/stockfish-19-lite-single.wasm";

// ================================================================================================
// WebView motorunun taşıma katmanı. WebView'ı <StockfishWebViewHost transport={...} /> render eder; bu sınıf
// host'a sayfayı verir, komutları injectJavaScript ile yollar, sayfanın mesajlarını satırlara çevirir.
// Sayfa sadece motor açıkken yüklüdür; close() WebView'ı kaldırır (worker ve WASM belleği gider).
// ================================================================================================

const HOST_TIMEOUT_MS = 5_000;
const PAGE_TIMEOUT_MS = 15_000;

export type WebViewHost = {
  setHtml: (html: string | null) => void;
  inject: (script: string) => void;
};

type PageMessage =
  | { type: "ready"; decodeMs: number; wasmBytes: number }
  | { type: "wasm-ready"; compileMs: number; sincePageStartMs: number }
  | { type: "line"; line: string }
  | { type: "error"; message: string }
  | { type: "log"; text: string };

function parsePageMessage(data: string): PageMessage | null {
  let value: unknown;
  try {
    value = JSON.parse(data);
  } catch {
    return null;
  }
  if (typeof value !== "object" || value === null || !("type" in value)) return null;
  return value as PageMessage;
}

/** Uygulama paketindeki .wasm asset'ini okur (geliştirmede Metro'dan önbelleğe indirilir). */
async function readWasmBase64(): Promise<string> {
  const asset = Asset.fromModule(STOCKFISH_WASM);
  await asset.downloadAsync();
  const uri = asset.localUri ?? asset.uri;
  return new File(uri).base64();
}

export class WebViewTransport implements UciTransport {
  private host: WebViewHost | null = null;
  private hostWaiters = new Set<() => void>();
  private lineListeners = new Set<(line: string) => void>();
  private noteListeners = new Set<(text: string) => void>();
  private failureListeners = new Set<(reason: string) => void>();
  private pageWaiter: { resolve: () => void; reject: (error: Error) => void } | null = null;
  private isOpen = false;

  constructor(private readonly activity: AppActivity = appStateActivity) {}

  /** Host bileşeni mount olunca çağırır. */
  attach(host: WebViewHost): () => void {
    this.host = host;
    this.hostWaiters.forEach((wake) => wake());
    this.hostWaiters.clear();
    return () => {
      if (this.host !== host) return;
      this.host = null;
      if (this.isOpen) this.fail("Engine host unmounted");
    };
  }

  /** Host, WebView'ın onMessage verisini buraya iletir. */
  handleMessage(data: string) {
    const message = parsePageMessage(data);
    if (!message) return;

    switch (message.type) {
      case "line":
        this.lineListeners.forEach((listener) => listener(message.line));
        break;
      case "ready":
        this.note(`page ready: ${message.wasmBytes} WASM bytes decoded in ${message.decodeMs} ms`);
        this.pageWaiter?.resolve();
        this.pageWaiter = null;
        break;
      case "wasm-ready":
        this.note(`WASM compiled in ${message.compileMs} ms (${message.sincePageStartMs} ms after page start)`);
        break;
      case "error":
        if (this.pageWaiter) {
          this.pageWaiter.reject(new EngineError("failed", message.message));
          this.pageWaiter = null;
        } else {
          this.fail(message.message);
        }
        break;
      case "log":
        this.note(message.text);
        break;
    }
  }

  /** Host, WebView içerik sürecinin kapandığını ya da yükleme hatasını bildirir. */
  handleFailure(reason: string) {
    if (this.pageWaiter) {
      this.pageWaiter.reject(new EngineError("failed", reason));
      this.pageWaiter = null;
    }
    this.fail(reason);
  }

  async open(signal?: AbortSignal): Promise<void> {
    const base64 = await readWasmBase64();
    throwIfAborted(signal);
    const html = buildEnginePage(base64);

    const host = await this.waitForHost(signal);
    await new Promise<void>((resolve, reject) => {
      const finish = (error?: Error) => {
        cancelTimer();
        signal?.removeEventListener("abort", onAbort);
        this.pageWaiter = null;
        if (error) reject(error);
        else resolve();
      };
      const cancelTimer = startForegroundTimer({
        activity: this.activity,
        ms: PAGE_TIMEOUT_MS,
        onExpire: () => finish(new EngineError("start-timeout", "Engine page did not load")),
      });
      const onAbort = () => finish(new EngineError("aborted", "Analysis aborted"));
      signal?.addEventListener("abort", onAbort, { once: true });
      this.pageWaiter = { resolve: () => finish(), reject: finish };
      host.setHtml(html);
    });

    this.isOpen = true;
  }

  send(command: string) {
    if (!this.isOpen) return;
    this.host?.inject(`window.__sf && window.__sf.command(${JSON.stringify(command)}); true;`);
  }

  onLine(listener: (line: string) => void) {
    this.lineListeners.add(listener);
    return () => {
      this.lineListeners.delete(listener);
    };
  }

  onNote(listener: (text: string) => void) {
    this.noteListeners.add(listener);
    return () => {
      this.noteListeners.delete(listener);
    };
  }

  onFailure(listener: (reason: string) => void) {
    this.failureListeners.add(listener);
    return () => {
      this.failureListeners.delete(listener);
    };
  }

  async close() {
    this.isOpen = false;
    this.pageWaiter = null;
    this.host?.setHtml(null);
  }

  private note(text: string) {
    this.noteListeners.forEach((listener) => listener(text));
  }

  private fail(reason: string) {
    this.isOpen = false;
    this.failureListeners.forEach((listener) => listener(reason));
  }

  private waitForHost(signal?: AbortSignal): Promise<WebViewHost> {
    if (this.host) return Promise.resolve(this.host);
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.hostWaiters.delete(wake);
        reject(new EngineError("unavailable", "Engine host is not mounted"));
      }, HOST_TIMEOUT_MS);
      const wake = () => {
        clearTimeout(timer);
        if (signal?.aborted) reject(new EngineError("aborted", "Analysis aborted"));
        else if (this.host) resolve(this.host);
      };
      this.hostWaiters.add(wake);
    });
  }
}
