/**
 * Where a page of a list starts, from `page[size]`, `page[after]` and
 * `page[before]` (JSON:API cursor pagination profile).
 */
export interface ICursorPage {
  /** How many resources the page holds; default 50, at most 200. */
  readonly size: number;
  /** Decoded `page[after]` cursor: the sort values of the last resource of the previous page. */
  readonly after?: readonly unknown[];
  /** Decoded `page[before]` cursor: the sort values of the first resource of the next page. */
  readonly before?: readonly unknown[];
}
