/**
 * A primary key, unique constraint or foreign key of a table.
 */
export interface ITableKey {
  /** The table's name. */
  readonly table: string;
  /** The key's name. */
  readonly name: string;
  /** Its columns in order. */
  readonly columns: readonly string[];
  /** For a foreign key: the referenced table. */
  readonly referencedTable?: string;
  /** For a foreign key: the referenced columns, in the order of `columns`. */
  readonly referencedColumns?: readonly string[];
}
