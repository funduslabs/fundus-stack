import type { ObjectReference } from "@fundusstack/authz";
import { sql } from "drizzle-orm";
import { platformSchema } from "../../../shared/database/tables/platformSchema.ts";
import type { TenantDataTable } from "../../../shared/database/interfaces/TenantDataTable.ts";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";

/**
 * The SpiceDB objects the rows of the transaction's tenant are, from the
 * tables that name an `objectType`.
 */
export async function listTenantObjects(
  transaction: TenantTransaction,
  tables: readonly TenantDataTable[],
): Promise<ObjectReference[]> {
  const objects: ObjectReference[] = [];
  for (const { table, objectType } of tables) {
    if (objectType === undefined) continue;
    const rows = await transaction.database.execute<{ id: string }>(
      sql`select id from ${sql.identifier(platformSchema.schemaName)}.${sql.identifier(table)} where tenant_id = ${transaction.tenantId}`,
    );
    objects.push(...[...rows].map((row) => ({ type: objectType, id: row.id })));
  }
  return objects;
}
