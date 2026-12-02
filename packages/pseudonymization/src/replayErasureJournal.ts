import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import type { JournalReplay } from "./interfaces/JournalReplay.ts";
import type { TenantWorkInput } from "./interfaces/TenantWorkInput.ts";
import { lookupOf } from "./lookupOf.ts";
import type { PseudonymizerContext } from "./PseudonymizerContext.ts";
import { decryptSubject } from "./subjectCipher.ts";

/** Mapping rows read per page. */
const PAGE_SIZE = 500;

/**
 * Journal replay after a restore (ADR 0013 §5.4), before the product
 * serves any request: decrypts each mapping row, computes its `lookup`
 * under every key version the journal names, and deletes the rows that
 * match an entry.
 */
export async function replayErasureJournal(
  context: PseudonymizerContext,
  input: TenantWorkInput,
): Promise<JournalReplay> {
  const { sql, tenantId } = input;
  await checkTenantTransaction(sql, tenantId);
  const entries = await context.journal.entries({ tenantId });
  if (entries.length === 0) return { deleted: 0 };
  const erased = new Set(entries.map((entry) => JSON.stringify([entry.keyVersion, entry.lookup])));
  const journalKeys = await Promise.all(
    [...new Set(entries.map((entry) => entry.keyVersion))].map(async (version) => ({
      version,
      key: await context.keys.keyOf({ tenantId, version }),
    })),
  );
  let deleted = 0;
  let after = "";
  for (;;) {
    const rows = await pageOf(sql, context.names.mapping, tenantId, after);
    if (rows.length === 0) return { deleted };
    for (const row of rows) {
      const pseudonym = String(row["pseudonym"]);
      const keyVersion = Number(row["key_version"]);
      after = pseudonym;
      const key = await context.keys.keyOf({ tenantId, version: keyVersion });
      const userId = decryptSubject(key, { tenantId, pseudonym, keyVersion }, String(row["subject"]));
      const listed = journalKeys.some(({ version, key: journalKey }) =>
        erased.has(JSON.stringify([version, lookupOf(journalKey, tenantId, userId)])),
      );
      if (!listed) continue;
      const removed = await sql.query(
        `delete from ${context.names.mapping} where tenant_id = $1 and pseudonym = $2 returning pseudonym`,
        [tenantId, pseudonym],
      );
      deleted += removed.length;
    }
  }
}

/** One page of mapping rows after a pseudonym. */
function pageOf(
  sql: TenantWorkInput["sql"],
  mapping: string,
  tenantId: string,
  after: string,
): Promise<readonly Record<string, unknown>[]> {
  return sql.query(
    `select pseudonym, subject, key_version from ${mapping} where tenant_id = $1 and pseudonym > $2
     order by pseudonym limit ${PAGE_SIZE}`,
    [tenantId, after],
  );
}
