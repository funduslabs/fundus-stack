import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IEnableProductsArgs } from "../../../interfaces/IEnableProductsArgs.ts";
import { lockTenantProducts } from "../../../repositories/lockTenantProducts.ts";
import { enableProducts } from "./enableProducts.ts";
import { queueEnabledRelationships } from "./queueEnabledRelationships.ts";

/**
 * Enables products for a tenant in the transaction that creates it: their
 * rows, `platform.product.enabled` for each and the relationships in the
 * outbox. The configuration names only installed products.
 *
 * @param transaction - The transaction of the new tenant.
 * @param input - The slugs of the products and who enables them.
 */
export async function enableNewTenantProducts(
  transaction: ITenantTransaction,
  input: IEnableProductsArgs,
): Promise<void> {
  await lockTenantProducts(transaction);
  const enabled = await enableProducts(transaction, input);
  await queueEnabledRelationships(transaction, { enabled, disabled: [] });
}
