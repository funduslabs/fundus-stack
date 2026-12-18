/** Which page of a list to read. */
export interface IPageCursor {
  /** The `after` of the previous page; the first page when absent. */
  readonly after?: string;
}
