import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import { emitEvent } from "../shared/outbox/emitEvent.ts";
import type { EmitProductPurgeDueInput } from "../interfaces/EmitProductPurgeDueInput.ts";
import { updateProductDeletion } from "../repositories/updateProductDeletion.ts";

/**
 * Emits `platform.product.purge_due` for a product of the transaction's
 * tenant, which tells the product to delete the tenant's data and to confirm
 * it, and records when: the first call starts the final deletion, a later one
 * repeats the event.
 */
export async function emitProductPurgeDue(
  transaction: TenantTransaction,
  input: EmitProductPurgeDueInput,
): Promise<void> {
  await updateProductDeletion(transaction, { product: input.product, changes: { purgeDueAt: new Date() } });
  await emitEvent(transaction, {
    type: "platform.product.purge_due",
    actor: input.actor,
    data: { tenantId: transaction.tenantId, productId: input.product },
  });
}
