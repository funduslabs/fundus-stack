/** One page of a list of the platform. */
export interface IListPage<TItem> {
  /** The items of the page. */
  readonly items: readonly TItem[];
  /** The cursor of the next page; none on the last one. */
  readonly after: string | undefined;
}
