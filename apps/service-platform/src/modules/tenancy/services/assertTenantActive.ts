import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { lockTenant } from "../repositories/lockTenant.ts";

/**
 * Locks the transaction's tenant and fails with `409` `conflict` unless it is
 * `active`: the final deletion of a product's data starts only then, since a
 * shut tenant's services can confirm nothing and a mark for deletion can
 * still be cancelled.
 *
 * @param transaction - The transaction of the tenant.
 * @returns Nothing, or the `409` of a tenant that is not active.
 */
export async function assertTenantActive(
  transaction: ITenantTransaction,
): Promise<IResult<void, IRequestError>> {
  const tenant = await lockTenant(transaction);
  if (tenant?.status === "active") return ok(undefined);
  return err({
    code: "conflict",
    detail: "The final deletion of a product's data starts only for an active organization.",
    source: { pointer: "/data/attributes/dataStatus" },
  });
}
