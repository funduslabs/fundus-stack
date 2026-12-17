import { FundusError } from "@fundusstack/core";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import { lockTenant } from "../repositories/lockTenant.ts";

/**
 * Locks the transaction's tenant against the start of its final deletion and
 * throws unless operators may still write its data: `404` when it does not
 * exist, `409` `conflict` while it is being deleted.
 */
export async function assertTenantChangeable(transaction: TenantTransaction): Promise<void> {
  const tenant = await lockTenant(transaction);
  if (tenant === undefined) throw new FundusError("not_found", "The tenant does not exist.", { status: 404 });
  if (tenant.status === "being_deleted") {
    throw new FundusError("conflict", "The tenant is being deleted; it can no longer be changed.", {
      status: 409,
    });
  }
}
