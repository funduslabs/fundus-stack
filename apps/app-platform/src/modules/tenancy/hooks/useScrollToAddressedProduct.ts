import { useLocation } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import type { IProductSettingsScroll } from "../interfaces/IProductSettingsScroll.ts";
import { scrollingBodyOf } from "../services/scrollingBodyOf.ts";
import { scrollToProduct } from "../services/scrollToProduct.ts";

/**
 * Scrolls to the product of the address after each navigation, except one
 * that only followed the scrolling (`SCROLLED_HERE`).
 *
 * @param scroll See {@link IProductSettingsScroll}.
 */
export function useScrollToAddressedProduct({ slug, list, ownScroll }: IProductSettingsScroll): void {
  const isMounted = useRef(false);
  // Another object after each navigation, also after one to the same address.
  const state = useLocation({ select: (location) => location.state });
  useEffect(() => {
    const element = list.current;
    const body = element && scrollingBodyOf(element);
    if (!element || !body || "isScrolledHere" in state) return undefined;
    const go = (isSmooth: boolean): void => {
      ownScroll.start();
      scrollToProduct({ list: element, body, slug, isSmooth });
    };
    go(isMounted.current);
    isMounted.current = true;
    // The settings of the products above load late and push this one down, until the user scrolls.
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
