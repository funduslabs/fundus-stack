import type { Sql, TransactionSql } from "postgres";

/**
 * How many rows of each given table the connection's role sees, by table;
 * tables it may not read are left out (it sees none of them).
 *
 * @param sql - The connection or transaction, as the role whose view is counted.
 * @param schema - The PostgreSQL schema of the tables.
 * @param tables - The names of the tables to count.
 * @returns The number of visible rows per readable table.
 */
export async function countVisibleRows(
  sql: Sql | TransactionSql,
  schema: string,
  tables: readonly string[],
): Promise<Map<string, number>> {
  const counts = new Map<string, number>();
  for (const table of tables) {
    const qualified = `${schema}.${table}`;
    const [readable] = await sql<{ isAllowed: boolean }[]>`
      select has_table_privilege(current_user, ${qualified}, 'SELECT') as "isAllowed"`;
    if (readable?.isAllowed !== true) continue;
    const [row] = await sql<{ count: number }[]>`select count(*)::int as count from ${sql(qualified)}`;
    counts.set(table, row?.count ?? 0);
  }
  return counts;
}
