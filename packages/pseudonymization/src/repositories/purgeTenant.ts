import { type IError, type IResult, ok } from "@fundusstack/core";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import type { TenantWorkInput } from "../interfaces/TenantWorkInput.ts";
import type { PseudonymizerContext } from "../interfaces/PseudonymizerContext.ts";

/**
 * Tenant purge when the product deletes the data of a tenant for good (ADR 0013 §5.5), first step, in
 * the product's transaction: marks the key versions row purged (creating it
 * if needed, which waits for a first use in flight), so every later
 * operation of the tenant fails with `tenant_purged`, and deletes the
 * mapping, the used approvals and the tenant's keys. The erasure journal
 * stays until `finishTenantPurge`, so a rollback loses no fence.
 */
export async function purgeTenant(
  context: PseudonymizerContext,
  input: TenantWorkInput,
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
