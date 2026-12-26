import { type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import type { ITenantWork } from "../interfaces/ITenantWork.ts";
import type { IPseudonymizerContext } from "../interfaces/IPseudonymizerContext.ts";

/**
 * Tenant purge when the product deletes the data of a tenant for good, first step, in
 * the product's transaction: marks the key versions row purged (creating it
 * if needed, which waits for a first use in flight), so every later
 * operation of the tenant fails with `tenant_purged`, and deletes the
 * mapping, the used approvals and the tenant's keys. The erasure journal
 * stays until `finishTenantPurge`, so a rollback loses no fence.
 *
 * @param context - The tables and tenant keys of the pseudonymization.
 * @param input - The tenant transaction and the tenant to purge.
 * @returns Nothing when the data is deleted and the tenant marked, or the error of the key store.
 */
export async function purgeTenant(
  context: IPseudonymizerContext,
  input: ITenantWork,
): Promise<IResult<void, IError>> {
  const { sql, tenantId } = input;
  const checked = await checkTenantTransaction(sql, tenantId);
  if (!checked.isOk) return checked;
  const { names } = context;
  await sql.query(
    `insert into ${names.key} as k (tenant_id, current_version, purged_at) values ($1, $2, now())
     on conflict (tenant_id) do update
       set previous_version = null,
           purged_at = coalesce(k.purged_at, excluded.purged_at)`,
    [tenantId, context.initialKeyVersion],
  );
  await sql.query(`delete from ${names.mapping} where tenant_id = $1`, [tenantId]);
  await sql.query(`delete from ${names.reidentification} where tenant_id = $1`, [tenantId]);
  const destroyed = await context.keys.destroy(input);
  return destroyed.isOk ? ok(undefined) : destroyed;
}
