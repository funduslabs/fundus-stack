/**
 * A row-level security policy of a table, as `pg_policies` lists it.
 */
export interface ITablePolicy {
  /** The table's name. */
  readonly table: string;
  /** The policy's name. */
  readonly name: string;
  /** The commands it applies to: `ALL`, `SELECT`, `INSERT`, `UPDATE` or `DELETE`. */
  readonly command: string;
  /** The `USING` expression, if any. */
  readonly using: string | null;
  /** The `WITH CHECK` expression, if any. */
  readonly withCheck: string | null;
}
