import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import type { DisableProductInput } from "../interfaces/DisableProductInput.ts";
import { deleteEnabledProduct } from "../repositories/deleteEnabledProduct.ts";
import { insertProductDeletion } from "../repositories/insertProductDeletion.ts";

/**
 * Disables a product for the transaction's tenant: deletes its row and
 * emits `platform.product.disabled`, which only that product receives. A
 * product that is not enabled changes nothing and emits nothing. Returns
 * whether it was enabled. The product keeps its data and its permissions;
 * enabling it again restores them, until an operator starts their final
 * deletion, no sooner than 30 days from now. It does not touch SpiceDB: the caller
 * holds `lockTenantProducts` and queues the deletion of the relationships
 * (`queueEnabledRelationships`).
 */
export async function disableProduct(
  transaction: TenantTransaction,
  input: DisableProductInput,
): Promise<boolean> {
  const row = await deleteEnabledProduct(transaction, { product: input.product });
  if (row === undefined) return false;
  await insertProductDeletion(transaction, { product: input.product });
  await emitEvent(transaction, {
    type: "platform.product.disabled",
    actor: input.actor,
    data: { productId: input.product },
  });
  return true;
}
