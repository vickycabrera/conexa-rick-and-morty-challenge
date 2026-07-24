import { act, renderHook } from "@testing-library/react";

import { useDebouncedValue } from "./useDebouncedValue";

describe("useDebouncedValue", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("returns the initial value immediately", () => {
    const { result } = renderHook(() => useDebouncedValue("rick", 400));

    expect(result.current).toBe("rick");
  });

  it("does not update until the delay has fully passed", () => {
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 400), {
      initialProps: { value: "rick" },
    });

    rerender({ value: "morty" });
    expect(result.current).toBe("rick");

    act(() => {
      jest.advanceTimersByTime(399);
    });
    expect(result.current).toBe("rick");

    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(result.current).toBe("morty");
  });

  it("resets the timer on rapid successive changes, so only the last value commits", () => {
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 400), {
      initialProps: { value: "r" },
    });

    rerender({ value: "ri" });
    act(() => {
      jest.advanceTimersByTime(200);
    });
    rerender({ value: "ric" });
    act(() => {
      jest.advanceTimersByTime(200);
    });
    // Only 200ms have passed since the last change ("ric") - shouldn't commit yet.
    expect(result.current).toBe("r");

    act(() => {
      jest.advanceTimersByTime(200);
    });
    expect(result.current).toBe("ric");
  });
});
