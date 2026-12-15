import { FundusError } from "@fundusstack/core";
import { checkNotPurged, keyVersionsOf } from "./activeKeyVersions.ts";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import type { KeyVersions } from "./interfaces/KeyVersions.ts";
import type { StartKeyRotationInput } from "./interfaces/StartKeyRotationInput.ts";
import type { PseudonymizerContext } from "./PseudonymizerContext.ts";

/**
 * Starts a rotation (ADR 0013 §6): checks that the key store has the new
 * version, then makes it current and the old one previous, with the key
 * versions row locked `FOR UPDATE` so it waits for every writer that read
 * the old versions. One rotation at a time (`rotation_running`, 409).
 */
export async function startKeyRotation(
  context: PseudonymizerContext,
  input: StartKeyRotationInput,
): Promise<KeyVersions> {
  const { sql, tenantId, version } = input;
  await checkTenantTransaction(sql, tenantId);
  if (!Number.isSafeInteger(version) || version < 1) {
    throw new FundusError("bad_request", "A key version is an integer of at least 1.");
  }
  await context.keys.keyOf({ tenantId, version });
  const inserted = await sql.query(
    `insert into ${context.names.key} (tenant_id, current_version) values ($1, $2)
     on conflict do nothing returning current_version`,
    [tenantId, version],
  );
  if (inserted.length > 0) return { current: version };
  // A first use may have created the row meanwhile: lock and read the winner.
  const [row] = await sql.query(
    `select current_version, previous_version, purged_at from ${context.names.key} where tenant_id = $1 for update`,
    [tenantId],
  );
  checkNotPurged(row);
  const versions = keyVersionsOf(row);
  if (versions.previous !== undefined) {
    throw new FundusError("rotation_running", "A key rotation is still running; finish it first.", {
      status: 409,
      details: { ...versions },
    });
  }
  if (version <= versions.current) {
    throw new FundusError("bad_request", "The new key version must be higher than the current one.", {
      details: { current: versions.current },
    });
  }
  await sql.query(
    `update ${context.names.key} set current_version = $2, previous_version = $3 where tenant_id = $1`,
    [tenantId, version, versions.current],
  );
  return { current: version, previous: versions.current };
}
