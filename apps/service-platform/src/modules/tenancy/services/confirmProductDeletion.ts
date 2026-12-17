import { FundusError } from "@fundusstack/core";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import { findProductDeletion } from "../../../repositories/findProductDeletion.ts";
import { lockTenantProducts } from "../../../repositories/lockTenantProducts.ts";
import { updateProductDeletion } from "../../../repositories/updateProductDeletion.ts";
import type { DeletionConfirmationResult } from "../interfaces/DeletionConfirmationResult.ts";
import { lockTenant } from "../repositories/lockTenant.ts";

/**
 * Records in the transaction of the tenant that a service has deleted the
 * data its product held for it: only while the final deletion of that
 * product's data runs (`409` `conflict`), so nothing can be confirmed ahead
 * of it, and not while the tenant itself is being deleted.
 */
export async function confirmProductDeletion(
  transaction: TenantTransaction,
  service: string,
): Promise<DeletionConfirmationResult> {
  const tenant = await lockTenant(transaction);
  if (tenant === undefined) throw new FundusError("not_found", "The tenant does not exist.", { status: 404 });
  await lockTenantProducts(transaction);
  const deletion = await findProductDeletion(transaction, { product: service });
  if (tenant.status === "being_deleted" || deletion === undefined || deletion.purgeDueAt === null) {
    throw new FundusError("conflict", "The data of the product is not being deleted.", { status: 409 });
  }
  if (deletion.confirmedAt !== null) {
    return {
      kind: "repeated",
      confirmation: { id: deletion.id, service, confirmedAt: deletion.confirmedAt },
    };
  }
  const confirmedAt = new Date();
  await updateProductDeletion(transaction, { product: service, changes: { confirmedAt } });
  return { kind: "recorded", confirmation: { id: deletion.id, service, confirmedAt } };
}
