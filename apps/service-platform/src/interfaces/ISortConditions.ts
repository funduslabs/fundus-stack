import type { SQL } from "drizzle-orm";

/**
 * The SQL of a list page's order: rows after the cursor, and `ORDER BY`.
 */
export interface ISortConditions {
  /** Rows after the cursor; undefined on the first page. */
  readonly after: SQL | undefined;
  /** The `ORDER BY` expressions. */
  readonly orderBy: readonly SQL[];
}
