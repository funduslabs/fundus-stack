/**
 * One page of a list.
 */
export interface FakePage<T> {
  /** The items of the page. */
  readonly items: readonly T[];
  /** `self`, `next` and `prev` (null at the ends). */
  readonly links: { readonly self: string; readonly next: string | null; readonly prev: string | null };
}
