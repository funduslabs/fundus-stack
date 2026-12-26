import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { lockTenant } from "../repositories/lockTenant.ts";

/**
 * Locks the transaction's tenant against the start of its final deletion and
 * fails unless operators may still write its data: `404` when it does not
 * exist, `409` `conflict` while it is being deleted.
 *
 * @param transaction - The transaction of the tenant.
 * @returns Nothing, or why the tenant cannot be changed.
 */
export async function assertTenantChangeable(
  transaction: ITenantTransaction,
): Promise<IResult<void, IRequestError>> {
  const tenant = await lockTenant(transaction);
  if (tenant === undefined) return err({ code: "not_found", detail: "The tenant does not exist." });
  if (tenant.status === "being_deleted") {
    return err({ code: "conflict", detail: "The tenant is being deleted; it can no longer be changed." });
  }
  return ok(undefined);
}
