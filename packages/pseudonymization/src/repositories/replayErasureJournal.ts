import { type IError, type IResult, ok } from "@fundusstack/core";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import type { ErasureJournalEntry } from "../interfaces/ErasureJournalEntry.ts";
import type { JournalReplay } from "../interfaces/JournalReplay.ts";
import type { TenantWorkInput } from "../interfaces/TenantWorkInput.ts";
import { lookupOf } from "../services/lookupOf.ts";
import type { PseudonymizerContext } from "../interfaces/PseudonymizerContext.ts";
import { storedKeyOf } from "../services/storedKeyOf.ts";
import { decryptSubject } from "../services/decryptSubject.ts";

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
): Promise<IResult<JournalReplay, IError>> {
  const { sql, tenantId } = input;
  const transaction = await checkTenantTransaction(sql, tenantId);
  if (!transaction.isOk) return transaction;
  const entries = await context.journal.entries({ tenantId });
  if (!entries.isOk) return entries;
  if (entries.value.length === 0) return ok({ deleted: 0 });
  const erased = new Set(entries.value.map((entry) => JSON.stringify([entry.keyVersion, entry.lookup])));
  const journalKeys = await journalKeysOf(context, input, entries.value);
  if (!journalKeys.isOk) return journalKeys;
  let deleted = 0;
  let after = "";
  for (;;) {
    const rows = await pageOf(sql, context.names.mapping, tenantId, after);
    if (rows.length === 0) return ok({ deleted });
    for (const row of rows) {
      const pseudonym = String(row["pseudonym"]);
      after = pseudonym;
      const listed = await isListed(context, input, { row, erased, journalKeys: journalKeys.value });
      if (!listed.isOk) return listed;
      if (!listed.value) continue;
      const removed = await sql.query(
        `delete from ${context.names.mapping} where tenant_id = $1 and pseudonym = $2 returning pseudonym`,
        [tenantId, pseudonym],
      );
      deleted += removed.length;
    }
  }
}

/** Whether the subject of a mapping row is listed in the journal under one of its keys. */
async function isListed(
  context: PseudonymizerContext,
  { sql, tenantId }: TenantWorkInput,
  input: {
    readonly row: Record<string, unknown>;
    readonly erased: ReadonlySet<string>;
    readonly journalKeys: readonly { readonly version: number; readonly key: Uint8Array }[];
  },
): Promise<IResult<boolean, IError>> {
  const pseudonym = String(input.row["pseudonym"]);
  const keyVersion = Number(input.row["key_version"]);
  const key = await storedKeyOf(context, { sql, tenantId, version: keyVersion });
  if (!key.isOk) return key;
  const userId = decryptSubject(key.value, { tenantId, pseudonym, keyVersion }, String(input.row["subject"]));
  if (!userId.isOk) return userId;
  return ok(
    input.journalKeys.some(({ version, key: journalKey }) =>
      input.erased.has(JSON.stringify([version, lookupOf(journalKey, tenantId, userId.value)])),
    ),
  );
}

/** The stored keys of the versions the journal names; a version newer than the backup is not stored. */
async function journalKeysOf(
  context: PseudonymizerContext,
  { sql, tenantId }: TenantWorkInput,
  entries: readonly ErasureJournalEntry[],
): Promise<IResult<readonly { readonly version: number; readonly key: Uint8Array }[], IError>> {
  const found: { readonly version: number; readonly key: Uint8Array }[] = [];
  for (const version of new Set(entries.map((entry) => entry.keyVersion))) {
    const key = await context.keys.keyOf({ sql, tenantId, version });
    if (!key.isOk) return key;
    if (key.value !== undefined) found.push({ version, key: key.value });
  }
  return ok(found);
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
