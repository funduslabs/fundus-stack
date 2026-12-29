/** What `scrollToSection` takes. */
export interface IScrollToSectionArgs {
  /** The element with the sections (`data-settings-section`). */
  readonly list: HTMLElement;
  /** The scrolling area. */
  readonly body: Element;
  /** The slug of the section; the top of the page without one. */
  readonly slug: string | undefined;
  /** Whether to glide there, unless the user prefers less motion. */
  readonly isSmooth: boolean;
}
