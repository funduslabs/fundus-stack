import { err, type IError, type IResult, ok } from "@fundusstack/core";
import { activeKeyVersions } from "./activeKeyVersions.ts";
import { checkSubject } from "../services/checkSubject.ts";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import { createPseudonym } from "../services/createPseudonym.ts";
import type { SubjectInput } from "../interfaces/SubjectInput.ts";
import { isErased } from "../services/isErased.ts";
import { lockSubject } from "./lockSubject.ts";
import type { PseudonymizerContext } from "../interfaces/PseudonymizerContext.ts";
import { storedKeyOf } from "../services/storedKeyOf.ts";
import { encryptSubject } from "../services/encryptSubject.ts";
import { subjectLookups } from "../services/subjectLookups.ts";

/**
 * Assignment (ADR 0013 §1.2): active key versions `FOR SHARE`, the subject
 * lock, the erasure journal, an existing row under any active version, or
 * else a new random pseudonym under the current version.
 */
export async function assignPseudonym(
  context: PseudonymizerContext,
  input: SubjectInput,
): Promise<IResult<string, IError>> {
  const { sql, tenantId, userId } = input;
  const subject = checkSubject(tenantId, userId);
  if (!subject.isOk) return subject;
  const transaction = await checkTenantTransaction(sql, tenantId);
  if (!transaction.isOk) return transaction;
  const versions = await activeKeyVersions(context, sql, tenantId);
  if (!versions.isOk) return versions;
  const lookups = await subjectLookups(context, versions.value, input);
  if (!lookups.isOk) return lookups;
  await lockSubject(sql, context.names.lockScope, tenantId, lookups.value.current);
  const erased = await isErased(context, input);
  if (!erased.isOk) return erased;
  if (erased.value) {
    return err({
      code: "pseudonym_subject_erased",
      detail: "The user was deleted; no pseudonym is assigned.",
    });
  }
  const placeholders = lookups.value.all.map((_, index) => `$${index + 2}`).join(", ");
  const [existing] = await sql.query(
    `select pseudonym from ${context.names.mapping} where tenant_id = $1 and lookup in (${placeholders})`,
    [tenantId, ...lookups.value.all],
  );
  if (existing !== undefined) return ok(String(existing["pseudonym"]));
  const pseudonym = createPseudonym();
  const key = await storedKeyOf(context, { sql, tenantId, version: versions.value.current });
  if (!key.isOk) return key;
  const encrypted = encryptSubject(
    key.value,
    { tenantId, pseudonym, keyVersion: versions.value.current },
    userId,
  );
  await sql.query(
    `insert into ${context.names.mapping} (tenant_id, pseudonym, subject, lookup, key_version) values ($1, $2, $3, $4, $5)`,
    [tenantId, pseudonym, encrypted, lookups.value.current, versions.value.current],
  );
  return ok(pseudonym);
}
