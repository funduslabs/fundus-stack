/** Where the sidebar reads the number of an entry (`NAVIGATION_COUNTS`). */
export interface INavigationCountSource {
  /** The parts of the query key; below the key that a change of the list makes stale. */
  readonly key: readonly string[];
  /** The list whose resources are counted, with its filters. */
  readonly path: string;
}
