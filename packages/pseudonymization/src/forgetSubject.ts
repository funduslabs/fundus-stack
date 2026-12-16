import { isFundusError } from "@fundusstack/core";
import { activeKeyVersions } from "./activeKeyVersions.ts";
import { checkSubject } from "./checkSubject.ts";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import type { Erasure } from "./interfaces/Erasure.ts";
import type { SubjectInput } from "./interfaces/SubjectInput.ts";
import { lockSubject } from "./lockSubject.ts";
import { lookupOf } from "./lookupOf.ts";
import type { PseudonymizerContext } from "./PseudonymizerContext.ts";
import { storedKeyOf } from "./storedKeyOf.ts";
import { subjectLookups } from "./subjectLookups.ts";

/**
 * Journals the subject under every stored key version, not only the current
 * one: a restore brings back the keys of the backup, and the replay must
 * still recognise the subject under them.
 */
async function journalSubject(context: PseudonymizerContext, input: SubjectInput): Promise<void> {
  const { sql, tenantId, userId } = input;
  const erasedAt = new Date().toISOString();
  for (const keyVersion of await context.keys.versionsOf({ sql, tenantId })) {
    const key = await storedKeyOf(context, { sql, tenantId, version: keyVersion });
    await context.journal.append({ tenantId, keyVersion, lookup: lookupOf(key, tenantId, userId), erasedAt });
  }
}

/**
 * Erasure (ADR 0013 §5.2): under the subject lock, the subject goes into
 * the erasure journal first and its mapping row is deleted. The journal
 * entry stays even if the product's transaction rolls back afterwards, so
 * the user stays fenced and a retry deletes the row.
 */
export async function forgetSubject(context: PseudonymizerContext, input: SubjectInput): Promise<Erasure> {
  const { sql, tenantId, userId } = input;
  checkSubject(tenantId, userId);
  await checkTenantTransaction(sql, tenantId);
  const versions = await activeKeyVersions(context, sql, tenantId).catch((error: unknown) => {
    // A purged tenant has no mapping left, and its journal goes with the purge.
    if (isFundusError(error) && error.code === "tenant_purged") return undefined;
    throw error;
  });
  if (versions === undefined) return { deleted: false };
  const lookups = await subjectLookups(context, versions, input);
  await lockSubject(sql, context.names.lockScope, tenantId, lookups.current);
  await journalSubject(context, input);
  const placeholders = lookups.all.map((_, index) => `$${index + 2}`).join(", ");
  const deleted = await sql.query(
    `delete from ${context.names.mapping} where tenant_id = $1 and lookup in (${placeholders}) returning pseudonym`,
    [tenantId, ...lookups.all],
  );
  return { deleted: deleted.length > 0 };
}
