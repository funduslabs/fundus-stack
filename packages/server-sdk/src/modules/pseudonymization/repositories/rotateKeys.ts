import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { activeKeyVersions } from "./activeKeyVersions.ts";
import { keyVersionsOf } from "../services/keyVersionsOf.ts";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import type { IKeyRotationProgress } from "../interfaces/IKeyRotationProgress.ts";
import type { IRotateKeysArgs } from "../interfaces/IRotateKeysArgs.ts";
import type { ITenantWork } from "../interfaces/ITenantWork.ts";
import { lockSubject } from "./lockSubject.ts";
import { lookupOf } from "../services/lookupOf.ts";
import type { IPseudonymizerContext } from "../interfaces/IPseudonymizerContext.ts";
import { storedKeyOf } from "../services/storedKeyOf.ts";
import { decryptSubject } from "../services/decryptSubject.ts";
import { encryptSubject } from "../services/encryptSubject.ts";

/** Default rows per step. */
const DEFAULT_BATCH_SIZE = 100;

/**
 * One step of the rotation job. With rows left under the
 * previous version: for each, the subject lock, then `subject` and `lookup`
 * under the current version in one statement; pseudonyms do not change.
 * Without: clears `previous`, in a step that holds no subject lock, so it
 * cannot deadlock with a writer waiting for one.
 *
 * @param context - The tables and tenant keys of the pseudonymization.
 * @param input - The tenant transaction, the tenant and the rows per step.
 * @returns How many rows were re-encrypted and whether the rotation is done, or the error of the key store.
 */
export async function rotateKeys(
  context: IPseudonymizerContext,
  input: IRotateKeysArgs,
): Promise<IResult<IKeyRotationProgress, IError>> {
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
  if (row === undefined || seen.previous === undefined) return ok({ rotated: 0, isDone: true });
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
    return ok({ rotated: 0, isDone: true });
  }
  const versions = await activeKeyVersions(context, sql, tenantId);
  if (!versions.isOk) return versions;
  if (versions.value.previous === undefined) return ok({ rotated: 0, isDone: true });
  return rotateBatch(context, input, {
    previous: versions.value.previous,
    current: versions.value.current,
    batchSize,
  });
}

/** Moves one batch of mapping rows from the previous key version to the current one. */
async function rotateBatch(
  context: IPseudonymizerContext,
  { sql, tenantId }: IRotateKeysArgs,
  versions: { readonly previous: number; readonly current: number; readonly batchSize: number },
): Promise<IResult<IKeyRotationProgress, IError>> {
  const { names } = context;
  const { previous, current } = versions;
  const keys = await keysOf(context, { sql, tenantId }, versions);
  if (!keys.isOk) return keys;
  const { previousKey, currentKey } = keys.value;
  const rows = await sql.query(
    `select pseudonym, subject from ${names.mapping} where tenant_id = $1 and key_version = $2
     order by pseudonym limit $3`,
    [tenantId, previous, versions.batchSize],
  );
  let rotated = 0;
  for (const candidate of rows) {
    const pseudonym = String(candidate["pseudonym"]);
    const userId = decryptSubject(
      previousKey,
      { tenantId, pseudonym, keyVersion: previous },
      String(candidate["subject"]),
    );
    if (!userId.isOk) return userId;
    const lookup = lookupOf(currentKey, tenantId, userId.value);
    await lockSubject({ sql, scope: names.lockScope, tenantId, lookup });
    const subject = encryptSubject(currentKey, { tenantId, pseudonym, keyVersion: current }, userId.value);
    // A row erased meanwhile is gone; one rotated meanwhile no longer has the previous version.
    const updated = await sql.query(
      `update ${names.mapping} set subject = $3, lookup = $4, key_version = $5
       where tenant_id = $1 and pseudonym = $2 and key_version = $6 returning pseudonym`,
      [tenantId, pseudonym, subject, lookup, current, previous],
    );
    rotated += updated.length;
  }
  return ok({ rotated, isDone: false });
}

/** The stored keys of the previous and the current version. */
async function keysOf(
  context: IPseudonymizerContext,
  { sql, tenantId }: ITenantWork,
  versions: { readonly previous: number; readonly current: number },
): Promise<IResult<{ readonly previousKey: Uint8Array; readonly currentKey: Uint8Array }, IError>> {
  const previousKey = await storedKeyOf(context, { sql, tenantId, version: versions.previous });
  if (!previousKey.isOk) return previousKey;
  const currentKey = await storedKeyOf(context, { sql, tenantId, version: versions.current });
  if (!currentKey.isOk) return currentKey;
  return ok({ previousKey: previousKey.value, currentKey: currentKey.value });
}
