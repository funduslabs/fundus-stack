/**
 * One page of a list.
 */
export interface IFakePage<TValue> {
  /** The items of the page. */
  readonly items: readonly TValue[];
  /** `self`, `next` and `prev` (null at the ends). */
  readonly links: { readonly self: string; readonly next: string | null; readonly prev: string | null };
}
