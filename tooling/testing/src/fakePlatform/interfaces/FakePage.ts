/**
 * One page of a list.
 */
export interface FakePage<T> {
  /** The items of the page. */
  readonly items: readonly T[];
  /** `self` and `next` (null on the last page). */
  readonly links: { readonly self: string; readonly next: string | null };
}
