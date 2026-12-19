import type { SQL } from "drizzle-orm";

/**
 * One sort field of a keyset page: the column (or expression), its
 * direction and the value of the cursor's resource.
 */
export interface IKeysetField {
  /** The sorted column or expression. */
  readonly column: SQL;
  /** Order of the page as read. */
  readonly direction: "ascending" | "descending";
  /** The cursor's value of this field. */
  readonly value: unknown;
}
