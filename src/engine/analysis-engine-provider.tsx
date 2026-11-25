import { type ReactNode, createContext, useCallback, useContext, useState } from "react";

import type { AnalysisEngine } from "@/engine/types";
import { createUciEngine } from "@/engine/uci-engine";
import { StockfishWebViewHost } from "@/engine/webview/stockfish-webview-host";
import { WebViewTransport } from "@/engine/webview/webview-transport";

// ================================================================================================
// Motor fabrikası. Gizli WebView host'u burada render edilir ama sayfa sadece bir motor start() edilince
// yüklenir ve dispose() ile kaldırılır; uygulama açılırken motor çalışmaz. Ekranlar sadece
// useCreateAnalysisEngine() ile AnalysisEngine alır, hangi motorun çalıştığını bilmez.
// ================================================================================================

const EngineFactoryContext = createContext<(() => AnalysisEngine) | null>(null);

export function AnalysisEngineProvider({ children }: { children: ReactNode }) {
  const [transport] = useState(() => new WebViewTransport());
  const createEngine = useCallback(() => createUciEngine(transport), [transport]);

  return (
    <EngineFactoryContext.Provider value={createEngine}>
      {children}
      <StockfishWebViewHost transport={transport} />
    </EngineFactoryContext.Provider>
  );
}

/** Yeni bir motor oturumu oluşturan fonksiyon. Aynı anda tek oturum açık olmalı (tek WebView). */
export function useCreateAnalysisEngine(): () => AnalysisEngine {
  const createEngine = useContext(EngineFactoryContext);
  if (!createEngine) throw new Error("useCreateAnalysisEngine must be used inside AnalysisEngineProvider");
  return createEngine;
}
