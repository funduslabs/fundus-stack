import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { emitEvent } from "../repositories/emitEvent.ts";
import type { IEmitProductPurgeDueArgs } from "../interfaces/IEmitProductPurgeDueArgs.ts";
import { updateProductDeletion } from "../repositories/updateProductDeletion.ts";

/**
 * Emits `platform.product.purge_due` for a product of the transaction's
 * tenant, which tells the product to delete the tenant's data and to confirm
 * it, and records when: the first call starts the final deletion, a later one
 * repeats the event.
 *
 * @param transaction - The transaction of the tenant whose data the product deletes.
 * @param input - The product and the actor the event names.
 */
export async function emitProductPurgeDue(
  transaction: ITenantTransaction,
  input: IEmitProductPurgeDueArgs,
): Promise<void> {
  await updateProductDeletion(transaction, { product: input.product, changes: { purgeDueAt: new Date() } });
  await emitEvent(transaction, {
    type: "platform.product.purge_due",
    actor: input.actor,
    data: { tenantId: transaction.tenantId, productId: input.product },
  });
}
