/** A part of a page with settings, and the address that opens the page at it. */
export interface ISettingsSubPage {
  /** The last segment of the address, e.g. the slug of a product's module. */
  readonly slug: string;
  /** The name of the part. */
  readonly name: string;
  /** The address. */
  readonly path: string;
}
