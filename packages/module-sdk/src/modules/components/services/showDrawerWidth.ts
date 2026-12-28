import { DRAWER_WIDTH } from "../constants/DRAWER_WIDTH.ts";
import { maxDrawerWidth } from "./maxDrawerWidth.ts";

/**
 * Gives a `Drawer` a width through `--drawer-width` of the area it opens in, where the page beside it reads it too.
 * Without a render, so that dragging the edge stays smooth.
 *
 * @param area What the drawer opens in.
 * @param width The wanted width in pixels.
 * @returns The width within the limits.
 */
export function showDrawerWidth(area: HTMLElement, width: number): number {
  const shown = Math.round(Math.min(Math.max(width, DRAWER_WIDTH.min), maxDrawerWidth(area)));
  area.style.setProperty("--drawer-width", `${shown}px`);
  return shown;
}
