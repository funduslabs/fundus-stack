import { useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { PRODUCT_SETTINGS_PATH } from "../../../constants/PRODUCT_SETTINGS_PATH.ts";
import { SCROLLED_HERE } from "../constants/SCROLLED_HERE.ts";
import type { IProductSettingsScroll } from "../interfaces/IProductSettingsScroll.ts";
import { productInViewOf } from "../services/productInViewOf.ts";
import { scrollingBodyOf } from "../services/scrollingBodyOf.ts";

/**
 * Replaces the address by the one of the product in view while the user
 * scrolls, without a new entry in the history.
 *
 * @param scroll See {@link IProductSettingsScroll}.
 */
export function useAddressOfProductInView({ slug, list, ownScroll }: IProductSettingsScroll): void {
  const navigate = useNavigate();
  const isScrolledHere = useLocation({ select: ({ state }) => "isScrolledHere" in state });
  useEffect(() => {
    const element = list.current;
    const body = element && scrollingBodyOf(element);
    if (!element || !body) return undefined;
    const handleScroll = (): void => {
      if (ownScroll.takesEvent()) return;
      const inView = productInViewOf(element, body);
      // Marked even for the same product: only then a click on its link scrolls back to its start.
      if (inView === slug && isScrolledHere) return;
      void navigate({
        to: inView === undefined ? PRODUCT_SETTINGS_PATH : `${PRODUCT_SETTINGS_PATH}/${inView}`,
        replace: true,
        resetScroll: false,
        state: (previous) => ({ ...previous, ...SCROLLED_HERE }),
      });
    };
    body.addEventListener("scroll", handleScroll, { passive: true });
    return () => body.removeEventListener("scroll", handleScroll);
  }, [slug, isScrolledHere, list, ownScroll, navigate]);
}
