/**
 * The first section with settings of a product.
 *
 * @param list The element with the sections of the products (`data-product-settings`).
 * @param slug The slug of the product, if any.
 * @returns The element, or `undefined`.
 */
export function productElementOf(list: HTMLElement, slug: string | undefined): HTMLElement | undefined {
  return [...list.querySelectorAll<HTMLElement>("[data-product-settings]")].find(
    (element) => element.dataset["productSettings"] === slug,
  );
}
