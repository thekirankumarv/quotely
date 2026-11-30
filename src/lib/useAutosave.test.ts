import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAutosave } from "./useAutosave";

describe("useAutosave", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("does not save the initial value", () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() => useAutosave("a", save));
    act(() => vi.advanceTimersByTime(1000));
    expect(save).not.toHaveBeenCalled();
    expect(result.current).toBe("idle");
  });

  it("debounces rapid edits into one save of the latest value", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const { result, rerender } = renderHook(({ v }) => useAutosave(v, save, 500), { initialProps: { v: "a" } });
    rerender({ v: "ab" });
    act(() => vi.advanceTimersByTime(300));
    rerender({ v: "abc" });
    expect(result.current).toBe("pending");
    await act(async () => vi.advanceTimersByTimeAsync(500));
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith("abc");
    expect(result.current).toBe("saved");
  });

  it("reports failures", async () => {
    const save = vi.fn().mockRejectedValue(new Error("offline"));
    const { result, rerender } = renderHook(({ v }) => useAutosave(v, save, 100), { initialProps: { v: 1 } });
    rerender({ v: 2 });
    await act(async () => vi.advanceTimersByTimeAsync(100));
    expect(result.current).toBe("error");
  });

  it("saves unsaved edits when the editor closes", () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const { rerender, unmount } = renderHook(({ v }) => useAutosave(v, save, 500), { initialProps: { v: "a" } });
    rerender({ v: "ab" });
    unmount();
    expect(save).toHaveBeenCalledWith("ab");
  });

  it("does not save again on close when nothing changed", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const { rerender, unmount } = renderHook(({ v }) => useAutosave(v, save, 100), { initialProps: { v: "a" } });
    rerender({ v: "b" });
    await act(async () => vi.advanceTimersByTimeAsync(100));
    unmount();
    expect(save).toHaveBeenCalledTimes(1);
  });
});
