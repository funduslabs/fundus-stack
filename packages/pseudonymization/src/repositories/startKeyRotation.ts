import { type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkKeyVersion } from "../services/checkKeyVersion.ts";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import { currentKeyOf } from "./currentKeyOf.ts";
import type { IKeyVersions } from "../interfaces/IKeyVersions.ts";
import type { IStartKeyRotationArgs } from "../interfaces/IStartKeyRotationArgs.ts";
import type { IPseudonymizerContext } from "../interfaces/IPseudonymizerContext.ts";
import { rotatableVersionsOf } from "../services/rotatableVersionsOf.ts";

/**
 * Starts a rotation: generates the key of the new version,
 * makes it current and the old one previous, with the key versions row
 * locked `FOR UPDATE` so it waits for every writer that read the old
 * versions. One rotation at a time (`rotation_running`, 409).
 *
 * @param context - The tables and tenant keys of the pseudonymization.
 * @param input - The tenant transaction, the tenant and the new key version.
 * @returns The new current and previous versions, `rotation_running`, `tenant_purged` or `bad_request` for a version that is not higher than the current one.
 */
export async function startKeyRotation(
  context: IPseudonymizerContext,
  input: IStartKeyRotationArgs,
): Promise<IResult<IKeyVersions, IError>> {
  const { sql, tenantId, version } = input;
  const transaction = await checkTenantTransaction(sql, tenantId);
  if (!transaction.isOk) return transaction;
  const checkedVersion = checkKeyVersion(version);
  if (!checkedVersion.isOk) return checkedVersion;
  const inserted = await sql.query(
    `insert into ${context.names.key} (tenant_id, current_version) values ($1, $2)
     on conflict do nothing returning current_version`,
    [tenantId, version],
  );
  if (inserted.length > 0) {
    const created = await context.keys.createKey({ sql, tenantId, version });
    return created.isOk ? ok({ current: version }) : created;
  }
  // A first use may have created the row meanwhile: lock and read the winner.
  const [row] = await sql.query(
    `select current_version, previous_version, purged_at from ${context.names.key} where tenant_id = $1 for update`,
    [tenantId],
  );
  const versions = rotatableVersionsOf(row, version);
  if (!versions.isOk) return versions;
  // Both keys are read from now on, also for a tenant that never used the old version.
  const previous = await currentKeyOf(context, { sql, tenantId, version: versions.value.current });
  if (!previous.isOk) return previous;
  const created = await context.keys.createKey({ sql, tenantId, version });
  if (!created.isOk) return created;
  await sql.query(
    `update ${context.names.key} set current_version = $2, previous_version = $3 where tenant_id = $1`,
    [tenantId, version, versions.value.current],
  );
  return ok({ current: version, previous: versions.value.current });
}
