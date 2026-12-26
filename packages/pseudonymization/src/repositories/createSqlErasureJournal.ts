import { type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import type { IContainsArgs } from "../interfaces/IContainsArgs.ts";
import type { IErasureJournal } from "../interfaces/IErasureJournal.ts";
import type { IErasureJournalEntry } from "../interfaces/IErasureJournalEntry.ts";
import type { IPseudonymSql } from "../interfaces/IPseudonymSql.ts";
import type { ICreateSqlErasureJournalArgs } from "../interfaces/ICreateSqlErasureJournalArgs.ts";
import { tableNamesOf } from "../services/tableNamesOf.ts";

/**
 * The erasure journal in a PostgreSQL database of its own, outside the
 * product database's backups (`erasureJournalMigrationSql`). Every
 * operation runs in its own tenant transaction of that database.
 *
 * @param input - The journal's table location and how to open a tenant transaction in its database.
 * @returns The erasure journal, or `invalid_config` for a bad schema or prefix.
 */
export function createSqlErasureJournal(
  input: ICreateSqlErasureJournalArgs,
): IResult<IErasureJournal, IError<"invalid_config">> {
  const names = tableNamesOf(input.tables);
  if (!names.isOk) return names;
  const { erasure } = names.value;
  return ok({
    append: (entry) =>
      inCheckedTransaction(input, entry.tenantId, async (sql) => {
        await sql.query(
          `insert into ${erasure} (tenant_id, key_version, lookup, erased_at) values ($1, $2, $3, $4)
           on conflict do nothing`,
          [entry.tenantId, entry.keyVersion, entry.lookup, entry.erasedAt],
        );
        return ok(undefined);
      }),
    contains: (args) =>
      inCheckedTransaction(input, args.tenantId, (sql) => containsSubject(sql, erasure, args)),
    entries: ({ tenantId }) =>
      inCheckedTransaction(input, tenantId, (sql) => entriesOf(sql, erasure, tenantId)),
    prune: ({ tenantId, erasedBefore }) =>
      inCheckedTransaction(input, tenantId, async (sql) => {
        const rows = await sql.query(
          `delete from ${erasure} where tenant_id = $1 and erased_at < $2 returning 1`,
          [tenantId, erasedBefore.toISOString()],
        );
        return ok(rows.length);
      }),
    purge: ({ tenantId }) =>
      inCheckedTransaction(input, tenantId, async (sql) => {
        const rows = await sql.query(`delete from ${erasure} where tenant_id = $1 returning key_version`, [
          tenantId,
        ]);
        return ok(
          [...new Set(rows.map((row) => Number(row["key_version"])))].toSorted((left, right) => left - right),
        );
      }),
  });
}

/**
 * Work in a tenant transaction of the journal database, once it is checked
 * to be one: row-level security would silently hide entries of a
 * transaction of another tenant.
 */
function inCheckedTransaction<TValue>(
  input: ICreateSqlErasureJournalArgs,
  tenantId: string,
  work: (sql: IPseudonymSql) => Promise<IResult<TValue, IError>>,
): Promise<IResult<TValue, IError>> {
  return input.inTenantTransaction(tenantId, async (sql) => {
    const checked = await checkTenantTransaction(sql, tenantId);
    return checked.isOk ? work(sql) : checked;
  });
}

/** Whether the journal lists the subject under one of the key versions it names. */
async function containsSubject(
  sql: IPseudonymSql,
  erasure: string,
  args: IContainsArgs,
): Promise<IResult<boolean, IError>> {
  const versions = await sql.query(
    `select distinct key_version from ${erasure} where tenant_id = $1 order by key_version`,
    [args.tenantId],
  );
  for (const { key_version: version } of versions) {
    const value = await args.lookupOf(Number(version));
    if (!value.isOk) return value;
    if (value.value === undefined) continue;
    const rows = await sql.query(
      `select 1 from ${erasure} where tenant_id = $1 and key_version = $2 and lookup = $3`,
      [args.tenantId, Number(version), value.value],
    );
    if (rows.length > 0) return ok(true);
  }
  return ok(false);
}

/** The tenant's journal entries, oldest first. */
async function entriesOf(
  sql: IPseudonymSql,
  erasure: string,
  tenantId: string,
): Promise<IResult<readonly IErasureJournalEntry[], IError>> {
  const rows = await sql.query(
    `select key_version, lookup, erased_at from ${erasure} where tenant_id = $1 order by erased_at`,
    [tenantId],
  );
  return ok(
    rows.map((row): IErasureJournalEntry => ({
      tenantId,
      keyVersion: Number(row["key_version"]),
      lookup: String(row["lookup"]),
      erasedAt: isoTimeOf(row["erased_at"]),
    })),
  );
}

/** A timestamp column as an ISO time; the driver reads it as a `Date` or a string. */
function isoTimeOf(value: unknown): string {
  return (value instanceof Date ? value : new Date(String(value))).toISOString();
}
