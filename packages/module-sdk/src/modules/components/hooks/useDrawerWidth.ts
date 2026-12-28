import { useLayoutEffect, useState } from "react";
import { DRAWER_WIDTH } from "../constants/DRAWER_WIDTH.ts";
import type { IDrawerProps } from "../interfaces/IDrawerProps.ts";
import type { IDrawerWidth } from "../interfaces/IDrawerWidth.ts";
import { showDrawerWidth } from "../services/showDrawerWidth.ts";

/**
 * Keeps the width of a drawer, within what fits into the window.
 *
 * @param area What the drawer opens in; the whole page by default.
 * @param props The width, if the caller keeps it, and what is called when it changes.
 * @returns The width and what changes it.
 */
export function useDrawerWidth(
  area: HTMLElement = document.documentElement,
  { width: givenWidth, onWidthChange }: Pick<IDrawerProps, "width" | "onWidthChange">,
): IDrawerWidth {
  const [ownWidth, setOwnWidth] = useState<number>(DRAWER_WIDTH.initial);
  const width = givenWidth ?? ownWidth;
  useLayoutEffect(() => {
    function show(): void {
      showDrawerWidth(area, width);
    }
    show();
    window.addEventListener("resize", show);
    return () => window.removeEventListener("resize", show);
  }, [area, width]);
  function setWidth(next: number): void {
    const shown = showDrawerWidth(area, next);
    setOwnWidth(shown);
    onWidthChange?.(shown);
  }
  return { area, width, setWidth };
}
