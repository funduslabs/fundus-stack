import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import type { EnableProductsInput } from "../interfaces/EnableProductsInput.ts";
import { deleteProductDeletion } from "../../../repositories/deleteProductDeletion.ts";
import { findProductDeletion } from "../../../repositories/findProductDeletion.ts";
import { insertEnabledProduct } from "../repositories/insertEnabledProduct.ts";

/**
 * Enables products for the transaction's tenant: stores a row for each
 * that is not enabled yet and emits `platform.product.enabled` for it. A
 * product that is enabled already changes nothing and emits nothing, so
 * replicas that start together enable a product once. Returns the slugs it
 * enabled. Enabling a disabled product ends the period before its data may
 * be deleted and forgets any confirmation; a product whose final deletion an
 * operator started stays disabled until its data is deleted. It does not touch SpiceDB: the caller holds `lockTenantProducts`
 * and queues the relationships (`queueEnabledRelationships`). The caller
 * checked that the products exist.
 */
export async function enableProducts(
  transaction: TenantTransaction,
  input: EnableProductsInput,
): Promise<string[]> {
  const enabled: string[] = [];
  for (const product of input.products) {
    const deletion = await findProductDeletion(transaction, { product });
    if (deletion !== undefined && deletion.purgeDueAt !== null) continue;
    const row = await insertEnabledProduct(transaction, { product });
    if (row === undefined) continue;
    await deleteProductDeletion(transaction, { product });
    enabled.push(product);
    await emitEvent(transaction, {
      type: "platform.product.enabled",
      actor: input.actor,
      data: { productId: product },
    });
  }
  return enabled;
}
