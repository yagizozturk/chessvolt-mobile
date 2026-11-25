import type { AppActivity, UciTransport } from "@/engine/types";

export type FakeActivity = AppActivity & { setForeground: (foreground: boolean) => void };

export function createFakeActivity(): FakeActivity {
  let foreground = true;
  const listeners = new Set<(foreground: boolean) => void>();
  return {
    isForeground: () => foreground,
    onChange(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setForeground(next) {
      foreground = next;
      listeners.forEach((listener) => listener(next));
    },
  };
}

/** Aramaya bir süre sonra cevap veren sahte Stockfish. stop gelince bekleyen aramayı hemen bitirir. */
export class FakeTransport implements UciTransport {
  sent: string[] = [];
  closed = false;
  /** go'dan bestmove'a kadar geçen süre. */
  searchMs = 100;
  /** Aranan pozisyonun (FEN) cevabı: info satırları ve bestmove. */
  answer: (fen: string) => { info: string[]; bestmove: string } = () => ({
    info: ["info depth 1 score cp 10 pv e2e4", "info depth 2 score cp 25 pv e2e4 e7e5"],
    bestmove: "e2e4",
  });
  /** true iken stop'a bestmove ile cevap verilmez (askıya alınmış WebView gibi). */
  ignoreStop = false;

  private fen = "";
  private pending: { timer: ReturnType<typeof setTimeout>; bestmove: string } | null = null;
  private lineListeners = new Set<(line: string) => void>();
  private failureListeners = new Set<(reason: string) => void>();

  async open() {}

  send(command: string) {
    this.sent.push(command);
    if (command === "uci") {
      this.emit("id name Fake Stockfish");
      this.emit("uciok");
    } else if (command === "isready") {
      this.emit("readyok");
    } else if (command.startsWith("position fen ")) {
      this.fen = command.slice("position fen ".length);
    } else if (command.startsWith("go ")) {
      const { info, bestmove } = this.answer(this.fen);
      const timer = setTimeout(() => {
        this.pending = null;
        info.forEach((line) => this.emit(line));
        this.emit(`bestmove ${bestmove}`);
      }, this.searchMs);
      this.pending = { timer, bestmove };
    } else if (command === "stop" && this.pending && !this.ignoreStop) {
      const { timer, bestmove } = this.pending;
      clearTimeout(timer);
      this.pending = null;
      this.emit(`bestmove ${bestmove}`);
    }
  }

  emit(line: string) {
    this.lineListeners.forEach((listener) => listener(line));
  }

  fail(reason: string) {
    this.failureListeners.forEach((listener) => listener(reason));
  }

  onLine(listener: (line: string) => void) {
    this.lineListeners.add(listener);
    return () => {
      this.lineListeners.delete(listener);
    };
  }

  onNote() {
    return () => undefined;
  }

  onFailure(listener: (reason: string) => void) {
    this.failureListeners.add(listener);
    return () => {
      this.failureListeners.delete(listener);
    };
  }

  async close() {
    this.closed = true;
  }

  goCount() {
    return this.sent.filter((command) => command.startsWith("go ")).length;
  }
}
