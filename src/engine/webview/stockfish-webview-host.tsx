import { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";

import { ENGINE_PAGE_BASE_URL } from "@/engine/webview/engine-page";
import type { WebViewTransport } from "@/engine/webview/webview-transport";

// ================================================================================================
// WebView motorunu taşıyan görünmez WebView; AnalysisEngineProvider bir kez render eder. Sayfa sadece motor
// açıkken yüklüdür; kapanınca WebView kaldırılır (worker ve WASM belleği gider).
// ================================================================================================
export function StockfishWebViewHost({ transport }: { transport: WebViewTransport }) {
  const [html, setHtml] = useState<string | null>(null);
  const webViewRef = useRef<WebView>(null);

  useEffect(
    () =>
      transport.attach({
        setHtml,
        inject: (script) => webViewRef.current?.injectJavaScript(script),
      }),
    [transport],
  );

  if (!html) return null;

  return (
    <View pointerEvents="none" style={styles.hidden}>
      <WebView
        ref={webViewRef}
        source={{ html, baseUrl: ENGINE_PAGE_BASE_URL }}
        onMessage={(event) => transport.handleMessage(event.nativeEvent.data)}
        onContentProcessDidTerminate={() => transport.handleFailure("WebView content process terminated (iOS)")}
        onRenderProcessGone={(event) =>
          transport.handleFailure(`WebView render process gone (Android, didCrash=${event.nativeEvent.didCrash})`)
        }
        onError={(event) => transport.handleFailure(`WebView error: ${event.nativeEvent.description}`)}
        javaScriptEnabled
        cacheEnabled={false}
        webviewDebuggingEnabled={__DEV__}
        style={styles.webView}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  hidden: { position: "absolute", width: 1, height: 1, opacity: 0, overflow: "hidden" },
  webView: { width: 1, height: 1, backgroundColor: "transparent" },
});
