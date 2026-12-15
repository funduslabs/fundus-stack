import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { toast } from "../services/toast.ts";
import { Toaster } from "./Toast.tsx";

afterEach(() => {
  act(() => toast.dismiss());
  cleanup();
});

/** The titles of the toasts on screen; the screen reader announcement is left out. */
const shown = (): (string | null)[] =>
  [...document.querySelectorAll('[data-slot="toast"]')].map((item) => item.textContent);

describe("toast", () => {
  it("shows a toast raised before and after the Toaster mounts", () => {
    act(() => void toast("Policy saved"));
    render(<Toaster />);
    act(() => void toast.success("Policy published", { description: "It applies now." }));
    expect(shown()).toEqual(["Policy saved", "Policy publishedIt applies now."]);
  });

  it("replaces the toast with the same id and dismisses it", () => {
    render(<Toaster />);
    act(() => void toast("Saving", { id: "save" }));
    act(() => void toast.error("Could not save", { id: "save" }));
    expect(shown()).toEqual(["Could not save"]);
    act(() => toast.dismiss("save"));
    expect(shown()).toEqual([]);
  });

  it("runs the action and closes the toast", () => {
    const handleClick = vi.fn<() => void>();
    render(<Toaster />);
    act(() => void toast("Server disabled", { action: { label: "Undo", onClick: handleClick } }));
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(handleClick).toHaveBeenCalledOnce();
    expect(shown()).toEqual([]);
  });

  it("closes after its duration", () => {
    vi.useFakeTimers();
    render(<Toaster duration={1000} />);
    act(() => void toast("Gone soon"));
    act(() => void vi.advanceTimersByTime(1100));
    expect(shown()).toEqual([]);
    vi.useRealTimers();
  });

  it("turns a loading toast into the outcome of its promise", async () => {
    render(<Toaster />);
    const failing = Promise.reject(new Error("offline"));
    await act(async () => {
      await expect(
        toast.promise(failing, { loading: "Syncing", success: "Synced", error: "Sync failed" }),
      ).rejects.toThrow("offline");
    });
    expect(shown()).toEqual(["Sync failed"]);
  });
});
