import type { IOwnScroll } from "../interfaces/IOwnScroll.ts";

/** Without a scroll event for this long, the page has arrived where it was scrolled to. */
const SETTLED_MS = 150;

/**
 * Keeps track of the scrolling the page started itself.
 *
 * @returns See {@link IOwnScroll}.
 */
export function createOwnScroll(): IOwnScroll {
  let until = 0;
  const start = (): void => {
    until = performance.now() + SETTLED_MS;
  };
  const takesEvent = (): boolean => {
    if (performance.now() >= until) return false;
    start();
    return true;
  };
  return { start, takesEvent };
}
