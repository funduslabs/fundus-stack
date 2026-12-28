import type { RefObject } from "react";
import type { IOwnScroll } from "./IOwnScroll.ts";

/** What the two directions between the address and the scroll position of the settings page share. */
export interface ISettingsScroll {
  /** The address of the page without a section. */
  readonly path: string;
  /** The section of the address, if any. */
  readonly slug: string | undefined;
  /** The element with the sections (`data-settings-section`). */
  readonly list: RefObject<HTMLDivElement | null>;
  /** The scrolling the page started itself, which must not change the address. */
  readonly ownScroll: IOwnScroll;
}
