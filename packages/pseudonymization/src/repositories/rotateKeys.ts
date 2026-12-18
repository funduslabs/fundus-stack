import { err, type IError, type IResult, ok } from "@fundusstack/core";
import { activeKeyVersions } from "./activeKeyVersions.ts";
import { keyVersionsOf } from "../services/keyVersionsOf.ts";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import type { KeyRotationProgress } from "../interfaces/KeyRotationProgress.ts";
import type { RotateKeysInput } from "../interfaces/RotateKeysInput.ts";
import { lockSubject } from "./lockSubject.ts";
import { lookupOf } from "../services/lookupOf.ts";
import type { PseudonymizerContext } from "../interfaces/PseudonymizerContext.ts";
import { storedKeyOf } from "../services/storedKeyOf.ts";
import { decryptSubject } from "../services/decryptSubject.ts";
import { encryptSubject } from "../services/encryptSubject.ts";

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
): Promise<IResult<KeyRotationProgress, IError>> {
  const { sql, tenantId } = input;
  const transaction = await checkTenantTransaction(sql, tenantId);
  if (!transaction.isOk) return transaction;
  const batchSize = input.batchSize ?? DEFAULT_BATCH_SIZE;
  if (!Number.isSafeInteger(batchSize) || batchSize < 1) {
    return err({ code: "bad_request", detail: "batchSize is an integer of at least 1." });
  }
  const { names } = context;
  const [row] = await sql.query(
    `select current_version, previous_version from ${names.key} where tenant_id = $1 and purged_at is null`,
    [tenantId],
  );
  const seen = keyVersionsOf(row);
  if (row === undefined || seen.previous === undefined) return ok({ rotated: 0, done: true });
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
    return ok({ rotated: 0, done: true });
  }
  const versions = await activeKeyVersions(context, sql, tenantId);
  if (!versions.isOk) return versions;
  if (versions.value.previous === undefined) return ok({ rotated: 0, done: true });
  return rotateBatch(context, input, {
    previous: versions.value.previous,
    current: versions.value.current,
    batchSize,
  });
}

/** Moves one batch of mapping rows from the previous key version to the current one. */
async function rotateBatch(
  context: PseudonymizerContext,
  { sql, tenantId }: RotateKeysInput,
  versions: { readonly previous: number; readonly current: number; readonly batchSize: number },
): Promise<IResult<KeyRotationProgress, IError>> {
  const { names } = context;
  const { previous, current } = versions;
  const previousKey = await storedKeyOf(context, { sql, tenantId, version: previous });
  if (!previousKey.isOk) return previousKey;
  const currentKey = await storedKeyOf(context, { sql, tenantId, version: current });
  if (!currentKey.isOk) return currentKey;
  const rows = await sql.query(
    `select pseudonym, subject from ${names.mapping} where tenant_id = $1 and key_version = $2
     order by pseudonym limit $3`,
    [tenantId, previous, versions.batchSize],
  );
  let rotated = 0;
  for (const candidate of rows) {
    const pseudonym = String(candidate["pseudonym"]);
    const userId = decryptSubject(
      previousKey.value,
      { tenantId, pseudonym, keyVersion: previous },
      String(candidate["subject"]),
    );
    if (!userId.isOk) return userId;
    const lookup = lookupOf(currentKey.value, tenantId, userId.value);
    await lockSubject(sql, names.lockScope, tenantId, lookup);
    const subject = encryptSubject(
      currentKey.value,
      { tenantId, pseudonym, keyVersion: current },
      userId.value,
    );
    // A row erased meanwhile is gone; one rotated meanwhile no longer has the previous version.
    const updated = await sql.query(
      `update ${names.mapping} set subject = $3, lookup = $4, key_version = $5
       where tenant_id = $1 and pseudonym = $2 and key_version = $6 returning pseudonym`,
      [tenantId, pseudonym, subject, lookup, current, previous],
    );
    rotated += updated.length;
  }
  return ok({ rotated, done: false });
}
