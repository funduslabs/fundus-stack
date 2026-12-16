import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import type { ErasureJournal } from "./interfaces/ErasureJournal.ts";
import type { ErasureJournalEntry } from "./interfaces/ErasureJournalEntry.ts";
import type { PseudonymSql } from "./interfaces/PseudonymSql.ts";
import type { SqlErasureJournalInput } from "./interfaces/SqlErasureJournalInput.ts";
import { tableNamesOf } from "./tableNamesOf.ts";

/**
 * The erasure journal in a PostgreSQL database of its own, outside the
 * product database's backups (`erasureJournalMigrationSql`). Every
 * operation runs in its own tenant transaction of that database.
 */
export function createSqlErasureJournal(input: SqlErasureJournalInput): ErasureJournal {
  const { erasure } = tableNamesOf(input.tables);
  // Row-level security would silently hide entries of a transaction of another tenant.
  const inTenantTransaction = <T>(tenantId: string, work: (sql: PseudonymSql) => Promise<T>): Promise<T> =>
    input.inTenantTransaction(tenantId, async (sql) => {
      await checkTenantTransaction(sql, tenantId);
      return work(sql);
    });
  return {
    append: (entry) =>
      inTenantTransaction(entry.tenantId, async (sql) => {
        await sql.query(
          `insert into ${erasure} (tenant_id, key_version, lookup, erased_at) values ($1, $2, $3, $4)
           on conflict do nothing`,
          [entry.tenantId, entry.keyVersion, entry.lookup, entry.erasedAt],
        );
      }),
    contains: ({ tenantId, ...lookup }) =>
      inTenantTransaction(tenantId, async (sql) => {
        const versions = await sql.query(
          `select distinct key_version from ${erasure} where tenant_id = $1 order by key_version`,
          [tenantId],
        );
        for (const { key_version: version } of versions) {
          const value = await lookup.lookupOf(Number(version));
          if (value === undefined) continue;
          const rows = await sql.query(
            `select 1 from ${erasure} where tenant_id = $1 and key_version = $2 and lookup = $3`,
            [tenantId, Number(version), value],
          );
          if (rows.length > 0) return true;
        }
        return false;
      }),
    entries: ({ tenantId }) =>
      inTenantTransaction(tenantId, async (sql) => {
        const rows = await sql.query(
          `select key_version, lookup, erased_at from ${erasure} where tenant_id = $1 order by erased_at`,
          [tenantId],
        );
        return rows.map((row): ErasureJournalEntry => ({
          tenantId,
          keyVersion: Number(row["key_version"]),
          lookup: String(row["lookup"]),
          erasedAt: new Date(row["erased_at"] as string | Date).toISOString(),
        }));
      }),
    prune: ({ tenantId, erasedBefore }) =>
      inTenantTransaction(tenantId, async (sql) => {
        const rows = await sql.query(
          `delete from ${erasure} where tenant_id = $1 and erased_at < $2 returning 1`,
          [tenantId, erasedBefore.toISOString()],
        );
        return rows.length;
      }),
    purge: ({ tenantId }) =>
      inTenantTransaction(tenantId, async (sql) => {
        const rows = await sql.query(`delete from ${erasure} where tenant_id = $1 returning key_version`, [
          tenantId,
        ]);
        return [...new Set(rows.map((row) => Number(row["key_version"])))].toSorted(
          (left, right) => left - right,
        );
      }),
  };
}
