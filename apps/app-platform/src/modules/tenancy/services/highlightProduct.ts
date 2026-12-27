import { PRODUCT_HIGHLIGHT } from "../constants/PRODUCT_HIGHLIGHT.ts";
import { prefersReducedMotion } from "./prefersReducedMotion.ts";

/**
 * Points out the settings of a product for a moment; only by colour for
 * users who prefer less motion.
 *
 * @param product The section of the product.
 */
export function highlightProduct(product: HTMLElement): void {
  const { growth, background } = PRODUCT_HIGHLIGHT;
  product.animate([...background.keyframes], background.options);
  if (!prefersReducedMotion()) product.animate([...growth.keyframes], growth.options);
}
