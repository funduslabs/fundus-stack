import { keyVersionsOf } from "./activeKeyVersions.ts";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import type { TenantPurge } from "./interfaces/TenantPurge.ts";
import type { TenantWorkInput } from "./interfaces/TenantWorkInput.ts";
import type { PseudonymizerContext } from "./PseudonymizerContext.ts";

/**
 * Tenant purge on `license.data_purge_due` (ADR 0013 §5.5), first step:
 * deletes the mapping, the used approvals and the key versions row of the
 * tenant in the product's transaction, and names the key versions to
 * destroy: every version from 1 up to the highest the tenant or its
 * journal used, since retired versions may still decrypt backups. The
 * erasure journal stays and keeps fencing erased subjects; the product
 * purges it (`ErasureJournal.purge`) only after this transaction committed
 * and the keys are destroyed.
 */
export async function purgeTenant(
  context: PseudonymizerContext,
  input: TenantWorkInput,
): Promise<TenantPurge> {
  const { sql, tenantId } = input;
  await checkTenantTransaction(sql, tenantId);
  const { names } = context;
  const [keyRow] = await sql.query(
    `delete from ${names.key} where tenant_id = $1 returning current_version, previous_version`,
    [tenantId],
  );
  const [used] = await sql.query(
    `select max(key_version) as highest from ${names.mapping} where tenant_id = $1`,
    [tenantId],
  );
  await sql.query(`delete from ${names.mapping} where tenant_id = $1`, [tenantId]);
  await sql.query(`delete from ${names.reidentification} where tenant_id = $1`, [tenantId]);
  const journalled = await context.journal.entries({ tenantId });
  const highest = Math.max(
    keyRow === undefined ? 0 : keyVersionsOf(keyRow).current,
    Number(used?.["highest"] ?? 0),
    ...journalled.map((entry) => entry.keyVersion),
  );
  return { keyVersions: Array.from({ length: highest }, (_, index) => index + 1) };
}
