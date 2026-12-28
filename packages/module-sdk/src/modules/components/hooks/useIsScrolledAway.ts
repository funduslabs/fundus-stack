import { type RefObject, useEffect, useState } from "react";

/** The height of the `PageBackBar`, below which the page scrolls. */
const BAR_HEIGHT = 48;

/**
 * Whether an element has scrolled up behind the `PageBackBar`, out of view.
 *
 * @param target The element, inside an `AppShellBody` or a page that scrolls with the window.
 * @returns Whether it is out of view at the top; false while it is further down.
 */
export function useIsScrolledAway(target: RefObject<HTMLElement | null>): boolean {
  const [isScrolledAway, setScrolledAway] = useState(false);
  useEffect(() => {
    const element = target.current;
    if (!element) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        const top = entry.rootBounds?.top ?? BAR_HEIGHT;
        setScrolledAway(!entry.isIntersecting && entry.boundingClientRect.top < top);
      },
      { root: element.closest("[data-slot=app-shell-body]"), rootMargin: `-${BAR_HEIGHT}px 0px 0px 0px` },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [target]);
  return isScrolledAway;
}
