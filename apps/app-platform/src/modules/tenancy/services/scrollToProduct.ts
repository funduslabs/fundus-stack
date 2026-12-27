import type { IScrollToProductArgs } from "../interfaces/IScrollToProductArgs.ts";
import { prefersReducedMotion } from "./prefersReducedMotion.ts";
import { productElementOf } from "./productElementOf.ts";

/**
 * Scrolls to the settings of a product, or to the top of the page without one.
 *
 * @param args See {@link IScrollToProductArgs}.
 */
export function scrollToProduct({ list, body, slug, isSmooth }: IScrollToProductArgs): void {
  const behavior = isSmooth && !prefersReducedMotion() ? "smooth" : "instant";
  const product = productElementOf(list, slug);
  if (product === undefined) body.scrollTo({ top: 0, behavior });
  else product.scrollIntoView({ block: "start", behavior });
}
