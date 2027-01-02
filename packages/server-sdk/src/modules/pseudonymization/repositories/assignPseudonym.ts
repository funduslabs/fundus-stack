import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { activeKeyVersions } from "./activeKeyVersions.ts";
import { checkSubject } from "../services/checkSubject.ts";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import { createPseudonym } from "../services/createPseudonym.ts";
import type { ISubject } from "../interfaces/ISubject.ts";
import { isErased } from "../services/isErased.ts";
import { lockSubject } from "./lockSubject.ts";
import type { IKeyVersions } from "../interfaces/IKeyVersions.ts";
import type { ISubjectLookups } from "../interfaces/ISubjectLookups.ts";
import type { IPseudonymizerContext } from "../interfaces/IPseudonymizerContext.ts";
import { storedKeyOf } from "../services/storedKeyOf.ts";
import { encryptSubject } from "../services/encryptSubject.ts";
import { subjectLookups } from "../services/subjectLookups.ts";

/**
 * Assignment: active key versions `FOR SHARE`, the subject
 * lock, the erasure journal, an existing row under any active version, or
 * else a new random pseudonym under the current version. The lock is
 * `shared` for a subject that has a row and `exclusive` for a first use.
 *
 * @param context - The tables, keys and journal of the pseudonymization.
 * @param input - The tenant transaction, the tenant and the user to assign a pseudonym to.
 * @returns The subject's pseudonym, or `pseudonym_subject_erased` when the journal lists the subject.
 */
export async function assignPseudonym(
  context: IPseudonymizerContext,
  input: ISubject,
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
  const known = await existingPseudonymOf(context, input, lookups.value.all);
  await lockSubject({
    sql,
    scope: context.names.lockScope,
    tenantId,
    lookup: lookups.value.current,
    mode: known === undefined ? "exclusive" : "shared",
  });
  const erased = await isErased(context, input);
  if (!erased.isOk) return erased;
  if (erased.value) {
    return err({
      code: "pseudonym_subject_erased",
      detail: "The user was deleted; no pseudonym is assigned.",
    });
  }
  // Read before the lock and still right: an erasure is in the journal before it deletes the row,
  // a rotation keeps the pseudonym, and a purge waits for the key versions read above.
  return known === undefined
    ? firstPseudonymOf(context, input, { versions: versions.value, lookups: lookups.value })
    : ok(known);
}

/** Writes the subject's first pseudonym, under the exclusive subject lock. */
async function firstPseudonymOf(
  context: IPseudonymizerContext,
  input: ISubject,
  active: { readonly versions: IKeyVersions; readonly lookups: ISubjectLookups },
): Promise<IResult<string, IError>> {
  const { sql, tenantId, userId } = input;
  const { versions, lookups } = active;
  // Another first use may have written it while this one waited for the lock.
  const existing = await existingPseudonymOf(context, input, lookups.all);
  if (existing !== undefined) return ok(existing);
  const pseudonym = createPseudonym();
  const key = await storedKeyOf(context, { sql, tenantId, version: versions.current });
  if (!key.isOk) return key;
  const encrypted = encryptSubject(key.value, { tenantId, pseudonym, keyVersion: versions.current }, userId);
  await sql.query(
    `insert into ${context.names.mapping} (tenant_id, pseudonym, subject, lookup, key_version) values ($1, $2, $3, $4, $5)`,
    [tenantId, pseudonym, encrypted, lookups.current, versions.current],
  );
  return ok(pseudonym);
}

/** The pseudonym of the subject's row under any of its lookups, if it has one. */
async function existingPseudonymOf(
  context: IPseudonymizerContext,
  { sql, tenantId }: ISubject,
  lookups: readonly string[],
): Promise<string | undefined> {
  const placeholders = lookups.map((_, index) => `$${index + 2}`).join(", ");
  const [existing] = await sql.query(
    `select pseudonym from ${context.names.mapping} where tenant_id = $1 and lookup in (${placeholders})`,
    [tenantId, ...lookups],
  );
  return existing === undefined ? undefined : String(existing["pseudonym"]);
}
