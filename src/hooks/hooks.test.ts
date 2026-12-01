import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import { useDebouncedValue } from "./useDebouncedValue";
import { useLocalStorage } from "./useLocalStorage";

describe("useLocalStorage", () => {
  it("reads an existing value and writes updates back", () => {
    localStorage.setItem("k", JSON.stringify([1, 2]));
    const { result } = renderHook(() => useLocalStorage<number[]>("k", []));
    expect(result.current[0]).toEqual([1, 2]);

    act(() => result.current[1]([3]));
    expect(result.current[0]).toEqual([3]);
    expect(localStorage.getItem("k")).toBe("[3]");
  });

  it("uses the fallback for missing, malformed or invalid data", () => {
    const fallback = () =>
      renderHook(() => useLocalStorage("k", ["fallback"], Array.isArray)).result
        .current[0];

    expect(fallback()).toEqual(["fallback"]);
    localStorage.setItem("k", "{not json");
    expect(fallback()).toEqual(["fallback"]);
    localStorage.setItem("k", JSON.stringify({ not: "array" }));
    expect(fallback()).toEqual(["fallback"]);
  });
});

describe("useDebouncedValue", () => {
  it("only updates after the value has been stable for the delay", () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(
      ({ v }) => useDebouncedValue(v, 400),
      {
        initialProps: { v: "a" },
      },
    );

    rerender({ v: "ab" });
    act(() => {
      vi.advanceTimersByTime(300);
    });
    rerender({ v: "abc" });
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(result.current).toBe("a");

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current).toBe("abc");
  });
});
