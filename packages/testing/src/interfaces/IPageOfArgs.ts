/**
 * Input of `pageOf`.
 */
export interface IPageOfArgs<TValue> {
  /** Every item. */
  readonly items: readonly TValue[];
  /** The sort key and cursor of an item. */
  readonly keyOf: (item: TValue) => string;
  /** The request URL with `page[…]`. */
  readonly url: URL;
}
