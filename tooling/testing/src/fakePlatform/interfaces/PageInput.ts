/**
 * Input of `pageOf`.
 */
export interface PageInput<T> {
  /** Every item. */
  readonly items: readonly T[];
  /** The sort key and cursor of an item. */
  readonly keyOf: (item: T) => string;
  /** The request URL with `page[size]` and `page[after]`. */
  readonly url: URL;
}
