import { useLocation } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import type { ISettingsScroll } from "../interfaces/ISettingsScroll.ts";
import { scrollingBodyOf } from "../services/scrollingBodyOf.ts";
import { scrollToSection } from "../services/scrollToSection.ts";

/**
 * Scrolls to the section of the address after each navigation, except one
 * that only followed the scrolling (`SCROLLED_HERE`).
 *
 * @param scroll See {@link ISettingsScroll}.
 */
export function useScrollToAddressedSection({ slug, list, ownScroll }: ISettingsScroll): void {
  const isMounted = useRef(false);
  // Another object after each navigation, also after one to the same address.
  const state = useLocation({ select: (location) => location.state });
  useEffect(() => {
    const element = list.current;
    const body = element && scrollingBodyOf(element);
    if (!element || !body || "isScrolledHere" in state) return undefined;
    const go = (isSmooth: boolean): void => {
      ownScroll.start();
      scrollToSection({ list: element, body, slug, isSmooth });
    };
    go(isMounted.current);
    isMounted.current = true;
    // The sections above load late and push this one down, until the user scrolls.
    let height = element.offsetHeight;
    const observer = new ResizeObserver(() => {
      if (element.offsetHeight === height) return;
      height = element.offsetHeight;
      go(false);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [state, slug, list, ownScroll]);
}
