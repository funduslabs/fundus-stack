import { FundusError } from "@fundusstack/core";
import { activeKeyVersions } from "./activeKeyVersions.ts";
import { checkSubject } from "./checkSubject.ts";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import { createPseudonym } from "./createPseudonym.ts";
import type { SubjectInput } from "./interfaces/SubjectInput.ts";
import { lockSubject } from "./lockSubject.ts";
import { lookupOf } from "./lookupOf.ts";
import type { PseudonymizerContext } from "./PseudonymizerContext.ts";
import { encryptSubject } from "./subjectCipher.ts";
import { subjectLookups } from "./subjectLookups.ts";

/**
 * Assignment (ADR 0013 §1.2): active key versions `FOR SHARE`, the subject
 * lock, the erasure journal, an existing row under any active version, or
 * else a new random pseudonym under the current version.
 */
export async function assignPseudonym(context: PseudonymizerContext, input: SubjectInput): Promise<string> {
  const { sql, tenantId, userId } = input;
  checkSubject(tenantId, userId);
  await checkTenantTransaction(sql, tenantId);
  const versions = await activeKeyVersions(context, sql, tenantId);
  const lookups = await subjectLookups(context, versions, tenantId, userId);
  await lockSubject(sql, context.names.lockScope, tenantId, lookups.current);
  const erased = await context.journal.contains({
    tenantId,
    lookupOf: async (version) => lookupOf(await context.keys.keyOf({ tenantId, version }), tenantId, userId),
  });
  if (erased) {
    throw new FundusError("pseudonym_subject_erased", "The user was deleted; no pseudonym is assigned.", {
      status: 403,
    });
  }
  const placeholders = lookups.all.map((_, index) => `$${index + 2}`).join(", ");
  const [existing] = await sql.query(
    `select pseudonym from ${context.names.mapping} where tenant_id = $1 and lookup in (${placeholders})`,
    [tenantId, ...lookups.all],
  );
  if (existing !== undefined) return String(existing["pseudonym"]);
  const pseudonym = createPseudonym();
  const key = await context.keys.keyOf({ tenantId, version: versions.current });
  const subject = encryptSubject(key, { tenantId, pseudonym, keyVersion: versions.current }, userId);
  await sql.query(
    `insert into ${context.names.mapping} (tenant_id, pseudonym, subject, lookup, key_version) values ($1, $2, $3, $4, $5)`,
    [tenantId, pseudonym, subject, lookups.current, versions.current],
  );
  return pseudonym;
}
