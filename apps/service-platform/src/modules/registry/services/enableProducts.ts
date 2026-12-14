import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { emitEvent } from "../../../shared/outbox/index.ts";
import type { EnabledProduct } from "../interfaces/EnabledProduct.ts";
import type { EnableProductsInput } from "../interfaces/EnableProductsInput.ts";
import { findEnabledProducts } from "../repositories/findEnabledProducts.ts";
import { insertEnabledProduct } from "../repositories/insertEnabledProduct.ts";

/**
 * Enables products for a tenant in one transaction: stores a row for each
 * that is not enabled yet and emits `platform.product.enabled` for it. A product that
 * is enabled already changes nothing and emits nothing, so replicas that
 * start together enable a product once. Returns every product enabled for
 * the tenant afterwards. It does not touch SpiceDB: the caller writes
 * `tenant#enabled_<namespace>` of what it gets back (`syncEnabledProducts`
 * does, in batches). The caller checked that the tenant and the products
 * exist.
 */
export async function enableProducts(
  context: ApplicationContext,
  input: EnableProductsInput,
): Promise<EnabledProduct[]> {
  const { tenantId, products, actor } = input;
  return withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      for (const product of products) {
        const row = await insertEnabledProduct(transaction, { product });
        if (row === undefined) continue;
        await emitEvent(transaction, {
          type: "platform.product.enabled",
          actor,
          data: { productId: product },
        });
      }
      return findEnabledProducts(transaction);
    },
  });
}
