import { useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { SCROLLED_HERE } from "../constants/SCROLLED_HERE.ts";
import type { IProductSettingsScroll } from "../interfaces/IProductSettingsScroll.ts";
import { highlightProduct } from "../services/highlightProduct.ts";
import { onceStill } from "../services/onceStill.ts";
import { productElementOf } from "../services/productElementOf.ts";
import { scrollingBodyOf } from "../services/scrollingBodyOf.ts";

/**
 * Points out the settings of a product for a moment once the page has
 * scrolled to them after a click on its link: on a page that fits the
 * window nothing else would show what was chosen.
 *
 * @param scroll See {@link IProductSettingsScroll}.
 */
export function useHighlightOfChosenProduct({ slug, list }: IProductSettingsScroll): void {
  const navigate = useNavigate();
  const isMounted = useRef(false);
  const state = useLocation({ select: (location) => location.state });
  useEffect(() => {
    const isFirst = !isMounted.current;
    isMounted.current = true;
    const product = list.current && productElementOf(list.current, slug);
    const body = product && scrollingBodyOf(product);
    if (isFirst || !product || !body || "isScrolledHere" in state) return undefined;
    return onceStill(body, () => {
      highlightProduct(product);
      // Marks the address as reached: only then another click on the same link is a new navigation.
      void navigate({
        to: ".",
        replace: true,
        resetScroll: false,
        state: (previous) => ({ ...previous, ...SCROLLED_HERE }),
      });
    });
  }, [state, slug, list, navigate]);
}
