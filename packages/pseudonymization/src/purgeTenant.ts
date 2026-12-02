import { keyVersionsOf } from "./activeKeyVersions.ts";
import { checkSubject } from "./checkSubject.ts";
import type { TenantPurge } from "./interfaces/TenantPurge.ts";
import type { TenantWorkInput } from "./interfaces/TenantWorkInput.ts";
import type { PseudonymizerContext } from "./PseudonymizerContext.ts";

/**
 * Tenant purge on `license.data_purge_due` (ADR 0013 §5.5): deletes the
 * mapping, the used approvals, the key versions row and the journal of the
 * tenant, and returns every key version it used, for the product to
 * destroy in the key store.
 */
export async function purgeTenant(
  context: PseudonymizerContext,
  input: TenantWorkInput,
): Promise<TenantPurge> {
  const { sql, tenantId } = input;
  checkSubject(tenantId);
  const { names } = context;
  const [keyRow] = await sql.query(
    `delete from ${names.key} where tenant_id = $1 returning current_version, previous_version`,
    [tenantId],
  );
  const used = await sql.query(`select distinct key_version from ${names.mapping} where tenant_id = $1`, [
    tenantId,
  ]);
  await sql.query(`delete from ${names.mapping} where tenant_id = $1`, [tenantId]);
  await sql.query(`delete from ${names.reidentification} where tenant_id = $1`, [tenantId]);
  const journalled = await context.journal.purge({ tenantId });
  const versions = new Set<number>([...journalled, ...used.map((row) => Number(row["key_version"]))]);
  if (keyRow !== undefined) {
    const active = keyVersionsOf(keyRow);
    versions.add(active.current);
    if (active.previous !== undefined) versions.add(active.previous);
  }
  return { keyVersions: [...versions].toSorted((left, right) => left - right) };
}
