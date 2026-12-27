/** What `scrollToProduct` takes. */
export interface IScrollToProductArgs {
  /** The element with the sections of the products (`data-product-settings`). */
  readonly list: HTMLElement;
  /** The scrolling area. */
  readonly body: Element;
  /** The slug of the product; the top of the page without one. */
  readonly slug: string | undefined;
  /** Whether to glide there, unless the user prefers less motion. */
  readonly isSmooth: boolean;
}
