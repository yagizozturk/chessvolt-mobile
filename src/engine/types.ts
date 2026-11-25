// ================================================================================================
// AnalysisEngine: ekranlar ve analiz algoritması motoru sadece bu arayüzle kullanır (CLAUDE.md kural 5).
// Tek implementasyon: web'in Stockfish 19 lite WASM'ı, gizli bir WebView'da (tek thread). Karar ve ölçümler:
// spike/engine branch'i, docs/engine-spike.md. UCI katmanı (uci-engine.ts) taşımadan bağımsızdır.
// ================================================================================================

export type EngineStartOptions = {
  hashMb: number;
};

export type EngineStartInfo = {
  /** UCI "id name" satırı, ör. "Stockfish 19". */
  engineName: string;
  /** start() çağrısından readyok'a kadar geçen süre. */
  startupMs: number;
};

export type SearchLimit = {
  depth: number;
  movetimeMs: number;
  /** Aranacak satır sayısı (MultiPV). Varsayılan 1. */
  multiPv?: number;
  /**
   * Aramanın üst sınırı (web: 20 sn); dolunca stop gönderilir ve "search-timeout" hatası verilir. Sadece uygulama
   * ön plandayken geçen süre sayılır.
   */
  timeoutMs?: number;
};

/** Bir MultiPV satırı. Skor hamle sırası kimdeyse onun açısındandır. */
export type EngineLine = {
  multipv: number;
  depth: number;
  /** pv'nin ilk hamlesi (UCI). */
  uci: string;
  scoreCp: number | null;
  mateIn: number | null;
  pv: string[];
};

export type EngineScore = {
  depth: number | null;
  scoreCp: number | null;
  mateIn: number | null;
};

export type SearchResult = {
  /** "bestmove" satırındaki hamle (UCI); oynanacak hamle yoksa null. */
  bestMove: string | null;
  /** Skoru olan en derin info satırı (web'in analyzeFen seçimi). Tek satırlı aramanın skoru budur. */
  score: EngineScore | null;
  /** Aynı iterasyondan karşılaştırılabilir satırlar, en iyisi önce (web'in pickComparableLines seçimi). */
  lines: EngineLine[];
  /** Son (tamamlanan) denemenin süresi. */
  elapsedMs: number;
  /** Uygulama arka plana geçtiği için yarıda kesilip baştan tekrarlanma sayısı. */
  restarts: number;
};

export type EngineEvent =
  | { type: "info-string"; text: string }
  | { type: "transport"; text: string }
  /** Arama arka plan ya da askıya alınma yüzünden kesildi; ön plana dönünce aynı pozisyon baştan aranır. */
  | { type: "search-interrupted"; reason: "background" | "suspended" }
  | { type: "failure"; reason: string };

export interface AnalysisEngine {
  /** Motoru başlatır, readyok gelince döner. Tekrar çağrılmaz; yeni oturum için yeni motor oluşturulur. */
  start(options: EngineStartOptions, signal?: AbortSignal): Promise<EngineStartInfo>;
  /**
   * Tek seferde bir arama. İptal edilen ya da zaman aşımına uğrayan aramanın bestmove'u bir sonrakine karışmaz.
   * Uygulama arka plandayken arama durdurulur ve ön plana dönünce aynı pozisyon baştan aranır.
   */
  analyze(fen: string, limit: SearchLimit, signal?: AbortSignal): Promise<SearchResult>;
  /** Olaylar: motorun "info string" satırları, taşıma notları, kesilen aramalar, çökme. Dinlemeyi bırakan fonksiyon döner. */
  onEvent(listener: (event: EngineEvent) => void): () => void;
  dispose(): Promise<void>;
}

/** Motoru süreçle konuşturan katman (WebView sayfası). uci-engine.ts bunun üstüne kurulur. */
export interface UciTransport {
  /** Motoru ayağa kaldırır; dönünce komut kabul eder. */
  open(signal?: AbortSignal): Promise<void>;
  send(command: string): void;
  onLine(listener: (line: string) => void): () => void;
  /** Taşıma katmanının not ettiği olaylar (ör. WASM derlendi). */
  onNote(listener: (text: string) => void): () => void;
  /** Motor süreci öldü (WebView içerik süreci kapandı, sayfa hatası). */
  onFailure(listener: (reason: string) => void): () => void;
  close(): Promise<void>;
}

/**
 * Uygulamanın ön planda olup olmadığı. iOS arka plandaki uygulamayı askıya alır; motor bu sırada arama yapmaz ve
 * zaman aşımı sayılmaz. Gerçek implementasyon AppState'e bakar (app-activity.ts); testler sahtesini verir.
 */
export interface AppActivity {
  isForeground(): boolean;
  onChange(listener: (foreground: boolean) => void): () => void;
}
