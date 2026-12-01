/**
 * One field of `sort`.
 */
export interface SortField {
  /** The attribute, e.g. `createdAt`. */
  readonly field: string;
  /** `descending` when written with `-`. */
  readonly direction: "ascending" | "descending";
}
