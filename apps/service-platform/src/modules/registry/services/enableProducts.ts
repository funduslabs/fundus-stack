import type { TenantTransaction } from "../../../shared/database/index.ts";
import { emitEvent } from "../../../shared/outbox/index.ts";
import type { EnableProductsInput } from "../interfaces/EnableProductsInput.ts";
import { insertEnabledProduct } from "../repositories/insertEnabledProduct.ts";

/**
 * Enables products for the transaction's tenant: stores a row for each
 * that is not enabled yet and emits `platform.product.enabled` for it. A
 * product that is enabled already changes nothing and emits nothing, so
 * replicas that start together enable a product once. Returns the slugs it
 * enabled. It does not touch SpiceDB: the caller holds `lockTenantProducts`
 * and queues the relationships (`queueEnabledRelationships`). The caller
 * checked that the products exist.
 */
export async function enableProducts(
  transaction: TenantTransaction,
  input: EnableProductsInput,
): Promise<string[]> {
  const enabled: string[] = [];
  for (const product of input.products) {
    const row = await insertEnabledProduct(transaction, { product });
    if (row === undefined) continue;
    enabled.push(product);
    await emitEvent(transaction, {
      type: "platform.product.enabled",
      actor: input.actor,
      data: { productId: product },
    });
  }
  return enabled;
}
