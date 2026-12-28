import { DRAWER_WIDTH } from "../constants/DRAWER_WIDTH.ts";

/**
 * How wide a `Drawer` may get, so that something of the page stays visible beside it.
 *
 * @param area What the drawer opens in.
 * @returns The width in pixels: three fifths of the area.
 */
export function maxDrawerWidth(area: HTMLElement): number {
  return Math.max(DRAWER_WIDTH.min, Math.round(area.clientWidth * 0.6));
}
