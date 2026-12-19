import { useDatabase } from "./useDatabase.ts";
import { tenantTablesOf } from "./tenantTablesOf.ts";
import type { IContractDatabase } from "../interfaces/IContractDatabase.ts";
import type { IContractDeletion } from "../interfaces/IContractDeletion.ts";

/**
 * What the service holds of a tenant: the rows of each tenant table that has
 * some, but for the kept ones, and `other data` for what lies outside.
 *
 * @param database - The connection and schema to read the tenant tables from.
 * @param deletion - The tables kept on purpose and how to count the data outside the tables.
 * @param tenantId - The tenant whose data is counted.
 * @returns The number of rows per table with any, plus `other data` when there is some.
 */
export async function countTenantData(
  database: IContractDatabase,
  deletion: IContractDeletion,
  tenantId: string,
): Promise<Record<string, number>> {
  const kept = new Set(deletion.keptTables);
  const tables = (await tenantTablesOf(database))
    .map((table) => table.name)
    .filter((name) => !kept.has(name));
  const counts: Record<string, number> = {};
  await useDatabase(database.url, async (sql) => {
    for (const table of tables) {
      const [row] = await sql<{ count: number }[]>`select count(*)::int as count
        from ${sql(`${database.schema}.${table}`)} where tenant_id = ${tenantId}`;
      if ((row?.count ?? 0) > 0) counts[table] = row?.count ?? 0;
    }
  });
  const other = (await deletion.countOtherData?.(tenantId)) ?? 0;
  if (other > 0) counts["other data"] = other;
  return counts;
}
