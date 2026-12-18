/**
 * The `links` of a page of a collection.
 */
export interface IListLinks {
  /** This page. */
  readonly self?: string;
  /** The previous page, `null` on the first. */
  readonly prev?: string | null;
  /** The next page, `null` on the last. */
  readonly next?: string | null;
}
