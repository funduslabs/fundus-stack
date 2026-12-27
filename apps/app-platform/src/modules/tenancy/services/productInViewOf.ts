/** How far below the top of the scrolling area a product still counts as the one in view, in pixels. */
const VIEW_LINE_PX = 80;

/**
 * The product whose settings the user looks at: the last one that starts
 * at or above a line near the top of the scrolling area; at the end of the
 * page the last one, which may be too short to reach that line.
 *
 * @param list The element with the sections of the products (`data-product-settings`).
 * @param body The scrolling area.
 * @returns The slug, or `undefined` above the first product.
 */
export function productInViewOf(list: HTMLElement, body: Element): string | undefined {
  const products = [...list.querySelectorAll<HTMLElement>("[data-product-settings]")];
  const line = body.getBoundingClientRect().top + VIEW_LINE_PX;
  // Scroll positions are fractional: within a pixel of the end is the end.
  const isAtEnd = body.scrollTop > 0 && body.scrollTop + body.clientHeight >= body.scrollHeight - 1;
  const inView = isAtEnd
    ? products.at(-1)
    : products.findLast((product) => product.getBoundingClientRect().top <= line);
  return inView?.dataset["productSettings"];
}
