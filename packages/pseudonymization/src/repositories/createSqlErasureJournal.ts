import { type IError, type IResult, ok } from "@fundusstack/core";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import type { IErasureJournal } from "../interfaces/IErasureJournal.ts";
import type { IErasureJournalEntry } from "../interfaces/IErasureJournalEntry.ts";
import type { IPseudonymSql } from "../interfaces/IPseudonymSql.ts";
import type { ICreateSqlErasureJournalArgs } from "../interfaces/ICreateSqlErasureJournalArgs.ts";
import { tableNamesOf } from "../services/tableNamesOf.ts";

/**
 * The erasure journal in a PostgreSQL database of its own, outside the
 * product database's backups (`erasureJournalMigrationSql`). Every
 * operation runs in its own tenant transaction of that database.
 */
export function createSqlErasureJournal(
  input: ICreateSqlErasureJournalArgs,
): IResult<IErasureJournal, IError<"invalid_config">> {
  const names = tableNamesOf(input.tables);
  if (!names.isOk) return names;
  const { erasure } = names.value;
  // Row-level security would silently hide entries of a transaction of another tenant.
  const inTenantTransaction = <TValue>(
    tenantId: string,
    work: (sql: IPseudonymSql) => Promise<IResult<TValue, IError>>,
  ): Promise<IResult<TValue, IError>> =>
    input.inTenantTransaction(tenantId, async (sql) => {
      const checked = await checkTenantTransaction(sql, tenantId);
      return checked.isOk ? work(sql) : checked;
    });
  return ok({
    append: (entry) =>
      inTenantTransaction(entry.tenantId, async (sql) => {
        await sql.query(
          `insert into ${erasure} (tenant_id, key_version, lookup, erased_at) values ($1, $2, $3, $4)
           on conflict do nothing`,
          [entry.tenantId, entry.keyVersion, entry.lookup, entry.erasedAt],
        );
        return ok(undefined);
      }),
    contains: ({ tenantId, ...lookup }) =>
      inTenantTransaction(tenantId, async (sql) => {
        const versions = await sql.query(
          `select distinct key_version from ${erasure} where tenant_id = $1 order by key_version`,
          [tenantId],
        );
        for (const { key_version: version } of versions) {
          const value = await lookup.lookupOf(Number(version));
          if (!value.isOk) return value;
          if (value.value === undefined) continue;
          const rows = await sql.query(
            `select 1 from ${erasure} where tenant_id = $1 and key_version = $2 and lookup = $3`,
            [tenantId, Number(version), value.value],
          );
          if (rows.length > 0) return ok(true);
        }
        return ok(false);
      }),
    entries: ({ tenantId }) =>
      inTenantTransaction(tenantId, async (sql) => {
        const rows = await sql.query(
          `select key_version, lookup, erased_at from ${erasure} where tenant_id = $1 order by erased_at`,
          [tenantId],
        );
        return ok(
          rows.map((row): IErasureJournalEntry => ({
            tenantId,
            keyVersion: Number(row["key_version"]),
            lookup: String(row["lookup"]),
            erasedAt: new Date(row["erased_at"] as string | Date).toISOString(),
          })),
        );
      }),
    prune: ({ tenantId, erasedBefore }) =>
      inTenantTransaction(tenantId, async (sql) => {
        const rows = await sql.query(
          `delete from ${erasure} where tenant_id = $1 and erased_at < $2 returning 1`,
          [tenantId, erasedBefore.toISOString()],
        );
        return ok(rows.length);
      }),
    purge: ({ tenantId }) =>
      inTenantTransaction(tenantId, async (sql) => {
        const rows = await sql.query(`delete from ${erasure} where tenant_id = $1 returning key_version`, [
          tenantId,
        ]);
        return ok(
          [...new Set(rows.map((row) => Number(row["key_version"])))].toSorted((left, right) => left - right),
        );
      }),
  });
}
