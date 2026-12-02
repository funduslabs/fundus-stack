/** A table name, optionally schema-qualified, that is safe to put into SQL text unquoted. */
const TABLE_NAME = /^[a-z_][a-z0-9_]*(\.[a-z_][a-z0-9_]*)?$/u;

/**
 * Returns the outbox table name when it is a plain `<schema>.<table>` of
 * lower-case letters, digits and underscores; throws otherwise, since it
 * goes into the SQL text.
 */
export function checkedTableName(table: string): string {
  if (!TABLE_NAME.test(table))
    throw new Error(`The outbox table name ${table} is not a plain <schema>.<table>.`);
  return table;
}
