import type { RefObject } from "react";
import type { IOwnScroll } from "./IOwnScroll.ts";

/** What the two directions between the address and the scroll position of the product settings share. */
export interface IProductSettingsScroll {
  /** The product of the address, if any. */
  readonly slug: string | undefined;
  /** The element with the sections of the products (`data-product-settings`). */
  readonly list: RefObject<HTMLDivElement | null>;
  /** The scrolling the page started itself, which must not change the address. */
  readonly ownScroll: IOwnScroll;
}
