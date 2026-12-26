import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { sql } from "drizzle-orm";
import { platformSchema } from "../../../tables/platformSchema.ts";
import type { ITenantDataTable } from "../../../interfaces/ITenantDataTable.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";

/**
 * Fails (`500` `internal`) unless every table of the schema with a column
 * `tenant_id` is one of the tables the deletion deletes, so a tenant is
 * never deleted half.
 *
 * @param transaction - The transaction of the tenant.
 * @param tables - The tables the deletion deletes.
 * @returns Nothing, or why the deletion must not run.
 */
export async function assertDeletionCoversSchema(
  transaction: ITenantTransaction,
  tables: readonly ITenantDataTable[],
): Promise<IResult<void, IRequestError>> {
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
  if (missing.length === 0) return ok(undefined);
  return err(
    internalError(`The deletion of a tenant does not cover the tables ${missing.toSorted().join(", ")}.`),
  );
}
