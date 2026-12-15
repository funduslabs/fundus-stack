import { FundusError } from "@fundusstack/core";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import type { TenantWorkInput } from "./interfaces/TenantWorkInput.ts";
import type { PseudonymizerContext } from "./PseudonymizerContext.ts";

/**
 * Last step of a tenant purge, once `purgeTenant` committed and the key
 * versions it named are destroyed: purges the erasure journal, then removes
 * the purge mark, so the tenant starts afresh if it returns. Without a
 * purge mark it is `bad_request`. A rollback after the journal purge keeps
 * the mark, which still fences the tenant; run it again.
 */
export async function finishTenantPurge(
  context: PseudonymizerContext,
  input: TenantWorkInput,
): Promise<void> {
  const { sql, tenantId } = input;
  await checkTenantTransaction(sql, tenantId);
  const [marked] = await sql.query(
    `select 1 from ${context.names.key} where tenant_id = $1 and purged_at is not null for update`,
    [tenantId],
  );
  if (marked === undefined) {
    throw new FundusError("bad_request", "The tenant has no purge to finish; call purgeTenant first.");
  }
  await context.journal.purge({ tenantId });
  await sql.query(`delete from ${context.names.key} where tenant_id = $1`, [tenantId]);
}
