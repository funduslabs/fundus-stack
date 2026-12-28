import { type KeyboardEvent, type PointerEvent, useRef } from "react";
import { DRAWER_WIDTH } from "../constants/DRAWER_WIDTH.ts";
import type { IDrawerResize } from "../interfaces/IDrawerResize.ts";
import type { IDrawerWidth } from "../interfaces/IDrawerWidth.ts";
import { showDrawerWidth } from "../services/showDrawerWidth.ts";

/**
 * Changes the width of a drawer by dragging its edge, with the arrow keys, and back with a double click. While it is
 * dragged, the area carries `data-drawer-resizing`, so the page beside it can follow without a transition.
 *
 * @param drawer The width and what changes it.
 * @returns The handlers of the edge.
 */
export function useDrawerResize({ area, width, setWidth }: IDrawerWidth): IDrawerResize {
  const dragged = useRef<number | undefined>(undefined);
  function handlePointerDown(event: PointerEvent<HTMLElement>): void {
    if (event.button !== 0) return;
    // No text selection; it would also keep the edge from getting the focus.
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    area.toggleAttribute("data-drawer-resizing", true);
  }
  function handlePointerMove(event: PointerEvent<HTMLElement>): void {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    dragged.current = showDrawerWidth(area, area.getBoundingClientRect().right - event.clientX);
  }
  function handleRelease(): void {
    area.toggleAttribute("data-drawer-resizing", false);
    if (dragged.current !== undefined) setWidth(dragged.current);
    dragged.current = undefined;
  }
  function handleKeyDown(event: KeyboardEvent<HTMLElement>): void {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    setWidth(width + (event.key === "ArrowLeft" ? DRAWER_WIDTH.step : -DRAWER_WIDTH.step));
  }
  return {
    onPointerDown: handlePointerDown,
    onPointerMove: handlePointerMove,
    onLostPointerCapture: handleRelease,
    onDoubleClick: () => setWidth(DRAWER_WIDTH.initial),
    onKeyDown: handleKeyDown,
  };
}
