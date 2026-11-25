import { EngineError } from "@/engine/engine-error";
import type { EngineEvent } from "@/engine/types";
import { createUciEngine } from "@/engine/uci-engine";

import { FakeTransport, createFakeActivity } from "./fakes";

const FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const LIMIT = { depth: 14, movetimeMs: 3_000, timeoutMs: 20_000 };

beforeEach(() => {
  jest.useFakeTimers({ doNotFake: ["queueMicrotask", "nextTick"] });
});

afterEach(() => {
  jest.useRealTimers();
});

async function startedEngine(transport = new FakeTransport(), activity = createFakeActivity()) {
  const engine = createUciEngine(transport, { activity });
  const events: EngineEvent[] = [];
  engine.onEvent((event) => events.push(event));
  const info = await engine.start({ hashMb: 64 });
  return { engine, transport, activity, events, info };
}

test("start runs the web's handshake", async () => {
  const { transport, info } = await startedEngine();

  expect(info.engineName).toBe("Fake Stockfish");
  expect(transport.sent).toEqual(["uci", "setoption name Hash value 64", "isready", "ucinewgame"]);
});

test("analyze sends position and go, and returns the deepest score and the lines", async () => {
  const { engine, transport } = await startedEngine();

  const result = engine.analyze(FEN, LIMIT);
  await jest.advanceTimersByTimeAsync(100);

  await expect(result).resolves.toMatchObject({
    bestMove: "e2e4",
    score: { depth: 2, scoreCp: 25, mateIn: null },
    lines: [{ multipv: 1, depth: 2, uci: "e2e4", scoreCp: 25 }],
    restarts: 0,
  });
  expect(transport.sent.slice(-2)).toEqual([`position fen ${FEN}`, "go depth 14 movetime 3000"]);
});

test("MultiPV is only set when it changes", async () => {
  const { engine, transport } = await startedEngine();

  const first = engine.analyze(FEN, { ...LIMIT, multiPv: 2 });
  const second = engine.analyze(FEN, { ...LIMIT, multiPv: 2 });
  await jest.advanceTimersByTimeAsync(200);
  await Promise.all([first, second]);

  expect(transport.sent.filter((command) => command.startsWith("setoption name MultiPV"))).toEqual([
    "setoption name MultiPV value 2",
  ]);
});

test("a search that runs past the timeout fails, and its late bestmove does not leak into the next search", async () => {
  const transport = new FakeTransport();
  const { engine } = await startedEngine(transport);
  transport.searchMs = 30_000;
  transport.ignoreStop = true;

  const slow = engine.analyze(FEN, LIMIT);
  const slowRejected = expect(slow).rejects.toMatchObject({ code: "search-timeout" });
  await jest.advanceTimersByTimeAsync(20_000);
  await slowRejected;

  // Sıradaki arama, durdurulan aramanın bestmove'u gelene kadar (en çok 3 sn) bekler.
  transport.ignoreStop = false;
  transport.searchMs = 100;
  const next = engine.analyze(FEN, LIMIT);
  await jest.advanceTimersByTimeAsync(3_000);
  expect(transport.goCount()).toBe(2);
  await jest.advanceTimersByTimeAsync(100);
  await expect(next).resolves.toMatchObject({ bestMove: "e2e4" });
});

test("going to the background stops the search and repeats it when the app is back", async () => {
  const transport = new FakeTransport();
  const { engine, activity, events } = await startedEngine(transport);
  transport.searchMs = 1_000;

  const result = engine.analyze(FEN, LIMIT);
  await jest.advanceTimersByTimeAsync(500);
  activity.setForeground(false);
  expect(transport.sent).toContain("stop");

  // Arka planda geçen süre zaman aşımına sayılmaz ve yeni arama başlamaz.
  await jest.advanceTimersByTimeAsync(120_000);
  expect(transport.goCount()).toBe(1);

  activity.setForeground(true);
  await jest.advanceTimersByTimeAsync(1_000);

  await expect(result).resolves.toMatchObject({ bestMove: "e2e4", restarts: 1 });
  expect(transport.goCount()).toBe(2);
  expect(events).toContainEqual({ type: "search-interrupted", reason: "background" });
});

test("a timeout that fires late because the process was suspended repeats the search instead of failing", async () => {
  const transport = new FakeTransport();
  const { engine, events } = await startedEngine(transport);
  transport.searchMs = 25_000;

  const result = engine.analyze(FEN, LIMIT);
  await jest.advanceTimersByTimeAsync(10);
  // AppState olayı gelmeden askıya alındı: duvar saati 60 sn ilerledi, zamanlayıcı dönüşte doldu.
  jest.setSystemTime(Date.now() + 60_000);
  // Tekrarlanan arama kısa sürsün; ilk arama hâlâ 25 sn'lik.
  transport.searchMs = 100;
  await jest.advanceTimersByTimeAsync(19_990);
  expect(events).toContainEqual({ type: "search-interrupted", reason: "suspended" });

  await jest.advanceTimersByTimeAsync(100);
  await expect(result).resolves.toMatchObject({ bestMove: "e2e4", restarts: 1 });
});

test("abort rejects right away with an AbortError", async () => {
  const transport = new FakeTransport();
  const { engine } = await startedEngine(transport);
  transport.searchMs = 10_000;
  const controller = new AbortController();

  const result = engine.analyze(FEN, LIMIT, controller.signal);
  await jest.advanceTimersByTimeAsync(10);
  controller.abort();

  await expect(result).rejects.toMatchObject({ name: "AbortError", code: "aborted" });
  expect(transport.sent).toContain("stop");
});

test("a dead WebView fails the running search and every later one", async () => {
  const transport = new FakeTransport();
  const { engine, events } = await startedEngine(transport);
  transport.searchMs = 10_000;

  const result = engine.analyze(FEN, LIMIT);
  transport.fail("WebView content process terminated (iOS)");

  await expect(result).rejects.toEqual(expect.any(EngineError));
  await expect(result).rejects.toMatchObject({ code: "failed" });
  await expect(engine.analyze(FEN, LIMIT)).rejects.toMatchObject({ code: "failed" });
  expect(events).toContainEqual({ type: "failure", reason: "WebView content process terminated (iOS)" });
});

test("dispose closes the transport and aborts the running and the queued searches", async () => {
  const transport = new FakeTransport();
  const { engine } = await startedEngine(transport);
  transport.searchMs = 10_000;

  const running = engine.analyze(FEN, LIMIT);
  await jest.advanceTimersByTimeAsync(10);
  const queued = engine.analyze(FEN, LIMIT);
  const rejected = Promise.all([
    expect(running).rejects.toMatchObject({ code: "aborted" }),
    expect(queued).rejects.toMatchObject({ code: "aborted" }),
  ]);
  await engine.dispose();
  await jest.advanceTimersByTimeAsync(3_000);

  await rejected;
  expect(transport.closed).toBe(true);
  expect(transport.goCount()).toBe(1);
});
