/** One page of a list: its items and the cursor of the next page. */
export interface IResourcePage<TItem> {
  /** The items of the page. */
  readonly items: readonly TItem[];
  /** The `page[after]` cursor of the next page; `undefined` on the last page. */
  readonly after: string | undefined;
}
