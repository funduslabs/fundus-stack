import { type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { activeKeyVersions } from "./activeKeyVersions.ts";
import { checkSubject } from "../services/checkSubject.ts";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import type { IErasure } from "../interfaces/IErasure.ts";
import type { ISubject } from "../interfaces/ISubject.ts";
import { lockSubject } from "./lockSubject.ts";
import { lookupOf } from "../services/lookupOf.ts";
import type { IPseudonymizerContext } from "../interfaces/IPseudonymizerContext.ts";
import { storedKeyOf } from "../services/storedKeyOf.ts";
import { subjectLookups } from "../services/subjectLookups.ts";

/**
 * Journals the subject under every stored key version, not only the current
 * one: a restore brings back the keys of the backup, and the replay must
 * still recognise the subject under them.
 */
async function journalSubject(
  context: IPseudonymizerContext,
  input: ISubject,
): Promise<IResult<void, IError>> {
  const { sql, tenantId, userId } = input;
  const erasedAt = new Date().toISOString();
  for (const keyVersion of await context.keys.versionsOf({ sql, tenantId })) {
    const key = await storedKeyOf(context, { sql, tenantId, version: keyVersion });
    if (!key.isOk) return key;
    const appended = await context.journal.append({
      tenantId,
      keyVersion,
      lookup: lookupOf(key.value, tenantId, userId),
      erasedAt,
    });
    if (!appended.isOk) return appended;
  }
  return ok(undefined);
}

/**
 * Erasure: under the subject lock, the subject goes into
 * the erasure journal first and its mapping row is deleted. The journal
 * entry stays even if the product's transaction rolls back afterwards, so
 * the user stays fenced and a retry deletes the row.
 *
 * @param context - The tables, keys and journal of the pseudonymization.
 * @param input - The tenant transaction, the tenant and the user to erase.
 * @returns Whether a mapping row was deleted, or the error of the journal or the key store.
 */
export async function forgetSubject(
  context: IPseudonymizerContext,
  input: ISubject,
): Promise<IResult<IErasure, IError>> {
  const { sql, tenantId, userId } = input;
  const subject = checkSubject(tenantId, userId);
  if (!subject.isOk) return subject;
  const transaction = await checkTenantTransaction(sql, tenantId);
  if (!transaction.isOk) return transaction;
  const versions = await activeKeyVersions(context, sql, tenantId);
  // A purged tenant has no mapping left, and its journal goes with the purge.
  if (!versions.isOk) return ok({ isDeleted: false });
  const lookups = await subjectLookups(context, versions.value, input);
  if (!lookups.isOk) return lookups;
  await lockSubject({ sql, scope: context.names.lockScope, tenantId, lookup: lookups.value.current });
  const journaled = await journalSubject(context, input);
  if (!journaled.isOk) return journaled;
  const placeholders = lookups.value.all.map((_, index) => `$${index + 2}`).join(", ");
  const deleted = await sql.query(
    `delete from ${context.names.mapping} where tenant_id = $1 and lookup in (${placeholders}) returning pseudonym`,
    [tenantId, ...lookups.value.all],
  );
  return ok({ isDeleted: deleted.length > 0 });
}
