import { act, renderHook, waitFor } from "@testing-library/react";

import { useImagesReady } from "./useImagesReady";

// jsdom doesn't actually load images, so `new Image()` needs a stand-in that
// resolves `onload`/`onerror` itself based on the requested URL.
class FakeImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;

  set src(value: string) {
    queueMicrotask(() => {
      if (value.startsWith("fail")) {
        this.onerror?.();
      } else {
        this.onload?.();
      }
    });
  }
}

describe("useImagesReady", () => {
  const originalImage = global.Image;

  beforeEach(() => {
    // @ts-expect-error - test double, doesn't need to satisfy the full DOM type.
    global.Image = FakeImage;
  });

  afterEach(() => {
    global.Image = originalImage;
    jest.useRealTimers();
  });

  it("is immediately ready when there are no urls", () => {
    const { result } = renderHook(() => useImagesReady([]));

    expect(result.current.ready).toBe(true);
    expect(result.current.failed.size).toBe(0);
  });

  it("becomes ready once every url has loaded", async () => {
    const { result } = renderHook(() => useImagesReady(["ok-1", "ok-2"]));

    expect(result.current.ready).toBe(false);
    await waitFor(() => expect(result.current.ready).toBe(true));
    expect(result.current.failed.size).toBe(0);
  });

  it("resets to not-ready when the url list changes, and tracks failures separately", async () => {
    const { result, rerender } = renderHook(({ urls }) => useImagesReady(urls), {
      initialProps: { urls: ["ok-1"] },
    });

    await waitFor(() => expect(result.current.ready).toBe(true));

    rerender({ urls: ["ok-1", "fail-2"] });
    expect(result.current.ready).toBe(false);

    jest.useFakeTimers({ advanceTimers: true });
    await waitFor(() => expect(result.current.ready).toBe(true), { timeout: 10000 });

    expect(result.current.failed.has("fail-2")).toBe(true);
    expect(result.current.failed.has("ok-1")).toBe(false);
  });

  it("never lets more than a handful of images load at the same time", async () => {
    // The actual point of the concurrency cap: a full page is ~20 avatars,
    // and firing all of them at once is exactly the burst that gets the
    // public API to 429. This locks in that no more than a small, fixed
    // number are ever in flight together, no matter how many urls come in.
    let inFlight = 0;
    let maxInFlight = 0;
    const releasers: Array<() => void> = [];

    class ThrottleTrackingImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_value: string) {
        inFlight += 1;
        maxInFlight = Math.max(maxInFlight, inFlight);
        releasers.push(() => {
          inFlight -= 1;
          this.onload?.();
        });
      }
    }
    // @ts-expect-error - test double, doesn't need to satisfy the full DOM type.
    global.Image = ThrottleTrackingImage;

    async function flushMicrotasks() {
      for (let i = 0; i < 5; i++) {
        await Promise.resolve();
      }
    }

    const urls = Array.from({ length: 12 }, (_, i) => `ok-${i}`);
    const { result } = renderHook(() => useImagesReady(urls));

    // All the "first wave" `src` assignments happen synchronously within the
    // effect, before any of them have resolved.
    expect(maxInFlight).toBeGreaterThan(0);
    expect(maxInFlight).toBeLessThan(urls.length);
    const concurrencyLimit = maxInFlight;

    while (releasers.length > 0 || inFlight > 0) {
      await act(async () => {
        releasers.shift()?.();
        await flushMicrotasks();
      });
      expect(inFlight).toBeLessThanOrEqual(concurrencyLimit);
    }

    await waitFor(() => expect(result.current.ready).toBe(true));
    expect(maxInFlight).toBe(concurrencyLimit);
  });
});
