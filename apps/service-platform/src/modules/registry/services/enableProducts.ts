import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { useAddressAuthorityRefusals } from "../../../clients/useAddressAuthorityRefusals.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { IEnableProductsArgs } from "../../../interfaces/IEnableProductsArgs.ts";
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
 *
 * @param transaction - The transaction of the tenant to enable the products for.
 * @param input - The slugs of the products and who enables them.
 * @returns The slugs of the products this call enabled.
 */
export async function enableProducts(
  transaction: ITenantTransaction,
  input: IEnableProductsArgs,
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
  // Which certificate authorities of addresses count follows the enabled products.
  if (enabled.length > 0) await useAddressAuthorityRefusals()(transaction.tenantId);
  return enabled;
}
