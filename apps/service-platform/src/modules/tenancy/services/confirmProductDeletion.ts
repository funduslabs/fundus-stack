import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { findProductDeletion } from "../../../repositories/findProductDeletion.ts";
import { lockTenantProducts } from "../../../repositories/lockTenantProducts.ts";
import { updateProductDeletion } from "../../../repositories/updateProductDeletion.ts";
import type { IDeletionConfirmationResult } from "../interfaces/IDeletionConfirmationResult.ts";
import { lockTenant } from "../repositories/lockTenant.ts";

/**
 * Records in the transaction of the tenant that a service has deleted the
 * data its product held for it: only while the final deletion of that
 * product's data runs (`409` `conflict`), so nothing can be confirmed ahead
 * of it, and not while the tenant itself is being deleted.
 *
 * @param transaction - The transaction of the tenant.
 * @param service - The slug of the confirming service.
 * @returns What the confirmation did, or why it is refused.
 */
export async function confirmProductDeletion(
  transaction: ITenantTransaction,
  service: string,
): Promise<IResult<IDeletionConfirmationResult, IRequestError>> {
  const tenant = await lockTenant(transaction);
  if (tenant === undefined) return err({ code: "not_found", detail: "The tenant does not exist." });
  await lockTenantProducts(transaction);
  const deletion = await findProductDeletion(transaction, { product: service });
  if (tenant.status === "being_deleted" || deletion === undefined || deletion.purgeDueAt === null) {
    return err({ code: "conflict", detail: "The data of the product is not being deleted." });
  }
  if (deletion.confirmedAt !== null) {
    return ok({
      kind: "repeated",
      confirmation: { id: deletion.id, service, confirmedAt: deletion.confirmedAt },
    });
  }
  const confirmedAt = new Date();
  await updateProductDeletion(transaction, { product: service, changes: { confirmedAt } });
  return ok({ kind: "recorded", confirmation: { id: deletion.id, service, confirmedAt } });
}
