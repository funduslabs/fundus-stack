/**
 * One page of a sorted list of keys (resource ids, relationships).
 */
export interface IdPage<TItem> {
  /** The items of the page. */
  readonly items: readonly TItem[];
  /** Cursor of the next page, when there is one. */
  readonly nextCursor?: string;
}
