import type { IObjectReference } from "@fundusstack/server-sdk/spicedb";
import { sql } from "drizzle-orm";
import { platformSchema } from "../../../tables/platformSchema.ts";
import type { ITenantDataTable } from "../../../interfaces/ITenantDataTable.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";

/**
 * The SpiceDB objects the rows of the transaction's tenant are, from the
 * tables that name an `objectType`.
 *
 * @param transaction - The transaction of the tenant whose objects are listed.
 * @param tables - The tables with tenant data; those without an `objectType` are skipped.
 * @returns The object references, one per row.
 */
export async function listTenantObjects(
  transaction: ITenantTransaction,
  tables: readonly ITenantDataTable[],
): Promise<IObjectReference[]> {
  const objects: IObjectReference[] = [];
  for (const { table, objectType } of tables) {
    if (objectType === undefined) continue;
    const rows = await transaction.database.execute<{ id: string }>(
      sql`select id from ${sql.identifier(platformSchema.schemaName)}.${sql.identifier(table)} where tenant_id = ${transaction.tenantId}`,
    );
    objects.push(...[...rows].map((row) => ({ type: objectType, id: row.id })));
  }
  return objects;
}
