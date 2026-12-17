import { FundusError } from "@fundusstack/core";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import { lockTenant } from "../repositories/lockTenant.ts";

/**
 * Locks the transaction's tenant and throws `409` `conflict` unless it is
 * `active`: the final deletion of a product's data starts only then, since a
 * shut tenant's services can confirm nothing and a mark for deletion can
 * still be cancelled.
 */
export async function assertTenantActive(transaction: TenantTransaction): Promise<void> {
  const tenant = await lockTenant(transaction);
  if (tenant?.status !== "active") {
    throw new FundusError(
      "conflict",
      "The final deletion of a product's data starts only for an active organization.",
      { status: 409, details: { source: { pointer: "/data/attributes/dataStatus" } } },
    );
  }
}
