/**
 * A table of the service's schema as the data isolation feature reads it
 * from the catalogs.
 */
export interface ITableSecurity {
  /** The table's name. */
  readonly name: string;
  /** Whether it has a `tenant_id` column. */
  readonly hasTenantId: boolean;
  /** Whether row-level security is enabled. */
  readonly enabled: boolean;
  /** Whether row-level security applies to the table's owner too (`FORCE`). */
  readonly forced: boolean;
  /** The names of its policies. */
  readonly policies: readonly string[];
}
