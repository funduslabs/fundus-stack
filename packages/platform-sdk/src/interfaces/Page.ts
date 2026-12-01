/** One page of a list: its items and the `links.next` of the answer. */
export interface Page<TItem> {
  /** The items of the page. */
  readonly items: readonly TItem[];
  /** The link to the next page; absent or `null` on the last page. */
  readonly next: string | null | undefined;
}
