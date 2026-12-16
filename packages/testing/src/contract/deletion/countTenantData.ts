import { useDatabase } from "../../postgres/useDatabase.ts";
import { tenantTablesOf } from "../database/tenantTablesOf.ts";
import type { ContractDatabase } from "../interfaces/ContractDatabase.ts";
import type { ContractDeletion } from "../interfaces/ContractDeletion.ts";

/**
 * What the service holds of a tenant: the rows of each tenant table that has
 * some, but for the kept ones, and `other data` for what lies outside.
 */
export async function countTenantData(
  database: ContractDatabase,
  deletion: ContractDeletion,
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
