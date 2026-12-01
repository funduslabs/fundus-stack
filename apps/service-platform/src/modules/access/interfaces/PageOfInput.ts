/**
 * A sorted list to cut one page from.
 */
export interface PageOfInput<TItem> {
  /** Every item, sorted by key. */
  readonly items: readonly TItem[];
  /** The key of an item, which the cursor holds. */
  readonly keyOf: (item: TItem) => string;
  /** `page[size]`. */
  readonly size: number;
  /** `page[after]`, when reading after a cursor. */
  readonly after?: string | undefined;
}
