import { sql } from "drizzle-orm";
import { platformSchema } from "../../../shared/database/tables/platformSchema.ts";
import type { TenantDataTable } from "../../../shared/database/interfaces/TenantDataTable.ts";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";

/**
 * Throws unless every table of the schema with a column `tenant_id` is one of
 * the tables the deletion deletes, so a tenant is never deleted half.
 */
export async function assertDeletionCoversSchema(
  transaction: TenantTransaction,
  tables: readonly TenantDataTable[],
): Promise<void> {
  // From the catalogue: `information_schema` hides a table the role has no rights on.
  const rows = await transaction.database.execute<{ name: string }>(
    sql`select c.relname as name from pg_catalog.pg_attribute a
        join pg_catalog.pg_class c on c.oid = a.attrelid
        join pg_catalog.pg_namespace n on n.oid = c.relnamespace
        where n.nspname = ${platformSchema.schemaName} and c.relkind in ('r', 'p')
          and a.attname = 'tenant_id' and not a.attisdropped`,
  );
  const covered = new Set(tables.map((entry) => entry.table));
  const missing = [...rows].map((row) => row.name).filter((name) => !covered.has(name));
  if (missing.length > 0) {
    throw new Error(`The deletion of a tenant does not cover the tables ${missing.toSorted().join(", ")}.`);
  }
}
