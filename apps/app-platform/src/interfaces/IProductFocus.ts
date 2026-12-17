/** Which product the top bar has selected, and how to select another. */
export interface IProductFocus {
  /** The slug of the selected product; `undefined` for "All products". */
  readonly focused: string | undefined;
  /** Selects a product, or "All products" with `undefined`. */
  readonly focus: (slug: string | undefined) => void;
}
