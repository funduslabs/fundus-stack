import { type RefObject, useRef, useState } from "react";
import { createOwnScroll } from "../services/createOwnScroll.ts";
import { useAddressOfProductInView } from "./useAddressOfProductInView.ts";
import { useHighlightOfChosenProduct } from "./useHighlightOfChosenProduct.ts";
import { useScrollToAddressedProduct } from "./useScrollToAddressedProduct.ts";

/**
 * Keeps the address and the scroll position of the product settings in
 * step: a link scrolls to its product and points it out, and scrolling changes the address
 * to the product in view.
 *
 * @param slug The product of the address, if any.
 * @returns The ref of the element with the sections of the products (`data-product-settings`).
 */
export function useProductSettingsScroll(slug: string | undefined): RefObject<HTMLDivElement | null> {
  const list = useRef<HTMLDivElement>(null);
  const [ownScroll] = useState(createOwnScroll);
  useScrollToAddressedProduct({ slug, list, ownScroll });
  useAddressOfProductInView({ slug, list, ownScroll });
  useHighlightOfChosenProduct({ slug, list, ownScroll });
  return list;
}
