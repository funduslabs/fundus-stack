/** A product with settings for the whole organization, and the address that opens the page at them. */
export interface IProductSettingsPage {
  /** The slug of the product's module. */
  readonly slug: string;
  /** The name of the product. */
  readonly name: string;
  /** The address of its settings. */
  readonly path: string;
}
