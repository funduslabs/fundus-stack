import { isFundusError } from "@fundusstack/core";
import { activeKeyVersions } from "./activeKeyVersions.ts";
import { checkSubject } from "./checkSubject.ts";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import type { Erasure } from "./interfaces/Erasure.ts";
import type { SubjectInput } from "./interfaces/SubjectInput.ts";
import { lockSubject } from "./lockSubject.ts";
import type { PseudonymizerContext } from "./PseudonymizerContext.ts";
import { subjectLookups } from "./subjectLookups.ts";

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
  const lookups = await subjectLookups(context, versions, tenantId, userId);
  await lockSubject(sql, context.names.lockScope, tenantId, lookups.current);
  await context.journal.append({
    tenantId,
    keyVersion: versions.current,
    lookup: lookups.current,
    erasedAt: new Date().toISOString(),
  });
  const placeholders = lookups.all.map((_, index) => `$${index + 2}`).join(", ");
  const deleted = await sql.query(
    `delete from ${context.names.mapping} where tenant_id = $1 and lookup in (${placeholders}) returning pseudonym`,
    [tenantId, ...lookups.all],
  );
  return { deleted: deleted.length > 0 };
}
