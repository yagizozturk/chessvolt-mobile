import { startForegroundTimer } from "@/engine/foreground-timer";

import { createFakeActivity } from "./fakes";

beforeEach(() => {
  jest.useFakeTimers({ doNotFake: ["queueMicrotask", "nextTick"] });
});

afterEach(() => {
  jest.useRealTimers();
});

test("expires after the given foreground time", () => {
  const onExpire = jest.fn();
  startForegroundTimer({ activity: createFakeActivity(), ms: 1_000, onExpire });

  jest.advanceTimersByTime(999);
  expect(onExpire).not.toHaveBeenCalled();
  jest.advanceTimersByTime(1);
  expect(onExpire).toHaveBeenCalledTimes(1);
});

test("does not count time spent in the background", () => {
  const activity = createFakeActivity();
  const onExpire = jest.fn();
  startForegroundTimer({ activity, ms: 1_000, onExpire });

  jest.advanceTimersByTime(600);
  activity.setForeground(false);
  jest.advanceTimersByTime(60_000);
  expect(onExpire).not.toHaveBeenCalled();

  activity.setForeground(true);
  jest.advanceTimersByTime(399);
  expect(onExpire).not.toHaveBeenCalled();
  jest.advanceTimersByTime(1);
  expect(onExpire).toHaveBeenCalledTimes(1);
});

test("a timer that fires late (process suspended) calls onSuspended instead of expiring", () => {
  const onExpire = jest.fn();
  const onSuspended = jest.fn();
  startForegroundTimer({ activity: createFakeActivity(), ms: 1_000, onExpire, onSuspended });

  // Süreç askıya alındı: duvar saati ilerledi ama zamanlayıcı çalışmadı.
  jest.setSystemTime(Date.now() + 30_000);
  jest.advanceTimersByTime(1_000);

  expect(onExpire).not.toHaveBeenCalled();
  expect(onSuspended).toHaveBeenCalledTimes(1);
});

test("without onSuspended a late timer re-arms with the same remaining time", () => {
  const onExpire = jest.fn();
  startForegroundTimer({ activity: createFakeActivity(), ms: 1_000, onExpire });

  jest.setSystemTime(Date.now() + 30_000);
  jest.advanceTimersByTime(1_000);
  expect(onExpire).not.toHaveBeenCalled();

  jest.advanceTimersByTime(1_000);
  expect(onExpire).toHaveBeenCalledTimes(1);
});

test("cancel stops the timer", () => {
  const onExpire = jest.fn();
  const cancel = startForegroundTimer({ activity: createFakeActivity(), ms: 1_000, onExpire });
  cancel();
  jest.advanceTimersByTime(5_000);
  expect(onExpire).not.toHaveBeenCalled();
});
