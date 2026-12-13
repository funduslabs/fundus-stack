import { keyVersionsOf } from "./activeKeyVersions.ts";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import type { TenantPurge } from "./interfaces/TenantPurge.ts";
import type { TenantWorkInput } from "./interfaces/TenantWorkInput.ts";
import type { PseudonymizerContext } from "./PseudonymizerContext.ts";

/**
 * Tenant purge when the product deletes the data of a tenant for good (ADR 0013 §5.5), first step, in
 * the product's transaction: marks the key versions row purged (creating it
 * if needed, which waits for a first use in flight), so every later
 * operation of the tenant fails with `tenant_purged`, and deletes the
 * mapping and the used approvals. It names the key versions to destroy:
 * every version from 1 up to the highest the tenant or its journal used,
 * since retired versions may still decrypt backups. The mark keeps the
 * highest version, so a retry names the same versions. The erasure journal
 * stays until `finishTenantPurge`.
 */
export async function purgeTenant(
  context: PseudonymizerContext,
  input: TenantWorkInput,
): Promise<TenantPurge> {
  const { sql, tenantId } = input;
  await checkTenantTransaction(sql, tenantId);
  const { names } = context;
  const [used] = await sql.query(
    `select max(key_version) as highest from ${names.mapping} where tenant_id = $1`,
    [tenantId],
  );
  let highest = Number(used?.["highest"] ?? 0);
  for (const entry of await context.journal.entries({ tenantId }))
    highest = Math.max(highest, entry.keyVersion);
  const [keyRow] = await sql.query(
    `insert into ${names.key} as k (tenant_id, current_version, purged_at) values ($1, $2, now())
     on conflict (tenant_id) do update
       set current_version = greatest(k.current_version, excluded.current_version),
           previous_version = null,
           purged_at = coalesce(k.purged_at, excluded.purged_at)
     returning current_version`,
    [tenantId, Math.max(highest, context.initialKeyVersion)],
  );
  highest = Math.max(highest, keyVersionsOf(keyRow).current);
  await sql.query(`delete from ${names.mapping} where tenant_id = $1`, [tenantId]);
  await sql.query(`delete from ${names.reidentification} where tenant_id = $1`, [tenantId]);
  return { keyVersions: Array.from({ length: highest }, (_, index) => index + 1) };
}
