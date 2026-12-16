import { FundusError } from "@fundusstack/core";
import { activeKeyVersions, keyVersionsOf } from "./activeKeyVersions.ts";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import type { KeyRotationProgress } from "./interfaces/KeyRotationProgress.ts";
import type { RotateKeysInput } from "./interfaces/RotateKeysInput.ts";
import { lockSubject } from "./lockSubject.ts";
import { lookupOf } from "./lookupOf.ts";
import type { PseudonymizerContext } from "./PseudonymizerContext.ts";
import { storedKeyOf } from "./storedKeyOf.ts";
import { decryptSubject, encryptSubject } from "./subjectCipher.ts";

/** Default rows per step. */
const DEFAULT_BATCH_SIZE = 100;

/**
 * One step of the rotation job (ADR 0013 §6). With rows left under the
 * previous version: for each, the subject lock, then `subject` and `lookup`
 * under the current version in one statement; pseudonyms do not change.
 * Without: clears `previous`, in a step that holds no subject lock, so it
 * cannot deadlock with a writer waiting for one.
 */
export async function rotateKeys(
  context: PseudonymizerContext,
  input: RotateKeysInput,
): Promise<KeyRotationProgress> {
  const { sql, tenantId } = input;
  await checkTenantTransaction(sql, tenantId);
  const batchSize = input.batchSize ?? DEFAULT_BATCH_SIZE;
  if (!Number.isSafeInteger(batchSize) || batchSize < 1) {
    throw new FundusError("bad_request", "batchSize is an integer of at least 1.");
  }
  const { names } = context;
  const [row] = await sql.query(
    `select current_version, previous_version from ${names.key} where tenant_id = $1 and purged_at is null`,
    [tenantId],
  );
  const seen = keyVersionsOf(row);
  if (row === undefined || seen.previous === undefined) return { rotated: 0, done: true };
  const [left] = await sql.query(
    `select 1 from ${names.mapping} where tenant_id = $1 and key_version = $2 limit 1`,
    [tenantId, seen.previous],
  );
  if (left === undefined) {
    // Assignment writes only under the current version, so no row can appear under the previous one.
    await sql.query(
      `update ${names.key} set previous_version = null where tenant_id = $1 and previous_version = $2
       and not exists (select 1 from ${names.mapping} where tenant_id = $1 and key_version = $2)`,
      [tenantId, seen.previous],
    );
    return { rotated: 0, done: true };
  }
  const versions = await activeKeyVersions(context, sql, tenantId);
  if (versions.previous === undefined) return { rotated: 0, done: true };
  const previous = versions.previous;
  const previousKey = await storedKeyOf(context, { sql, tenantId, version: previous });
  const currentKey = await storedKeyOf(context, { sql, tenantId, version: versions.current });
  const rows = await sql.query(
    `select pseudonym, subject from ${names.mapping} where tenant_id = $1 and key_version = $2
     order by pseudonym limit $3`,
    [tenantId, previous, batchSize],
  );
  let rotated = 0;
  for (const candidate of rows) {
    const pseudonym = String(candidate["pseudonym"]);
    const userId = decryptSubject(
      previousKey,
      { tenantId, pseudonym, keyVersion: previous },
      String(candidate["subject"]),
    );
    const lookup = lookupOf(currentKey, tenantId, userId);
    await lockSubject(sql, names.lockScope, tenantId, lookup);
    const subject = encryptSubject(currentKey, { tenantId, pseudonym, keyVersion: versions.current }, userId);
    // A row erased meanwhile is gone; one rotated meanwhile no longer has the previous version.
    const updated = await sql.query(
      `update ${names.mapping} set subject = $3, lookup = $4, key_version = $5
       where tenant_id = $1 and pseudonym = $2 and key_version = $6 returning pseudonym`,
      [tenantId, pseudonym, subject, lookup, versions.current, previous],
    );
    rotated += updated.length;
  }
  return { rotated, done: false };
}
