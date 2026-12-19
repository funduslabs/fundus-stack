import { eq, sql } from "drizzle-orm";
import { platformSchema } from "../../../tables/platformSchema.ts";
import type { ITenantDataTable } from "../../../interfaces/ITenantDataTable.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { tenancyDeletionMarker } from "../tables/tenancyDeletionMarker.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";

/**
 * Deletes every row of the transaction's tenant: table by table in the given
 * order, then the tenant itself, and records that a tenant was deleted. Row-level
 * security admits only the rows of this tenant besides the filter.
 *
 * @param transaction - The transaction of the tenant to delete.
 * @param tables - The tables with tenant data, in the order their rows are deleted.
 */
export async function deleteTenantRows(
  transaction: ITenantTransaction,
  tables: readonly ITenantDataTable[],
): Promise<void> {
  for (const { table } of tables) {
    await transaction.database.execute(
      sql`delete from ${sql.identifier(platformSchema.schemaName)}.${sql.identifier(table)} where tenant_id = ${transaction.tenantId}`,
    );
  }
  const deletedAt = new Date();
  await transaction.database
    .insert(tenancyDeletionMarker)
    .values({ deletedAt })
    .onConflictDoUpdate({ target: tenancyDeletionMarker.onlyRow, set: { deletedAt } });
  await transaction.database.delete(tenancyTenant).where(eq(tenancyTenant.id, transaction.tenantId));
}
