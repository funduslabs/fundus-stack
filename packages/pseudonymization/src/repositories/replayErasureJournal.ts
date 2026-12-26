import { type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import type { IErasureJournalEntry } from "../interfaces/IErasureJournalEntry.ts";
import type { IJournalReplay } from "../interfaces/IJournalReplay.ts";
import type { ITenantWork } from "../interfaces/ITenantWork.ts";
import { lookupOf } from "../services/lookupOf.ts";
import type { IPseudonymizerContext } from "../interfaces/IPseudonymizerContext.ts";
import { storedKeyOf } from "../services/storedKeyOf.ts";
import { decryptSubject } from "../services/decryptSubject.ts";

/** Mapping rows read per page. */
const PAGE_SIZE = 500;

/**
 * Journal replay after a restore, before the product
 * serves any request: decrypts each mapping row, computes its `lookup`
 * under every key version the journal names, and deletes the rows that
 * match an entry.
 *
 * @param context - The tables, keys and journal of the pseudonymization.
 * @param input - The tenant transaction and the tenant whose restored rows are checked.
 * @returns How many restored mapping rows were deleted, or the error of the journal or the key store.
 */
export async function replayErasureJournal(
  context: IPseudonymizerContext,
  input: ITenantWork,
): Promise<IResult<IJournalReplay, IError>> {
  const { sql, tenantId } = input;
  const transaction = await checkTenantTransaction(sql, tenantId);
  if (!transaction.isOk) return transaction;
  const entries = await context.journal.entries({ tenantId });
  if (!entries.isOk) return entries;
  if (entries.value.length === 0) return ok({ deleted: 0 });
  const listing = {
    erased: new Set(entries.value.map((entry) => JSON.stringify([entry.keyVersion, entry.lookup]))),
    journalKeys: await journalKeysOf(context, input, entries.value),
  };
  if (!listing.journalKeys.isOk) return listing.journalKeys;
  let deleted = 0;
  let after = "";
  for (;;) {
    const rows = await pageOf(context, input, after);
    if (rows.length === 0) return ok({ deleted });
    const page = await deleteListed(context, input, {
      rows,
      erased: listing.erased,
      journalKeys: listing.journalKeys.value,
    });
    if (!page.isOk) return page;
    deleted += page.value;
    after = String(rows.at(-1)?.["pseudonym"]);
  }
}

/** Deletes the rows of one page whose subject the journal lists; the number deleted. */
async function deleteListed(
  context: IPseudonymizerContext,
  input: ITenantWork,
  page: {
    readonly rows: readonly Record<string, unknown>[];
    readonly erased: ReadonlySet<string>;
    readonly journalKeys: readonly { readonly version: number; readonly key: Uint8Array }[];
  },
): Promise<IResult<number, IError>> {
  let deleted = 0;
  for (const row of page.rows) {
    const listed = await isListed(context, input, { ...page, row });
    if (!listed.isOk) return listed;
    if (!listed.value) continue;
    const removed = await input.sql.query(
      `delete from ${context.names.mapping} where tenant_id = $1 and pseudonym = $2 returning pseudonym`,
      [input.tenantId, String(row["pseudonym"])],
    );
    deleted += removed.length;
  }
  return ok(deleted);
}

/** Whether the subject of a mapping row is listed in the journal under one of its keys. */
async function isListed(
  context: IPseudonymizerContext,
  { sql, tenantId }: ITenantWork,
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
  context: IPseudonymizerContext,
  { sql, tenantId }: ITenantWork,
  entries: readonly IErasureJournalEntry[],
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
  context: IPseudonymizerContext,
  { sql, tenantId }: ITenantWork,
  after: string,
): Promise<readonly Record<string, unknown>[]> {
  return sql.query(
    `select pseudonym, subject, key_version from ${context.names.mapping} where tenant_id = $1 and pseudonym > $2
     order by pseudonym limit ${PAGE_SIZE}`,
    [tenantId, after],
  );
}
