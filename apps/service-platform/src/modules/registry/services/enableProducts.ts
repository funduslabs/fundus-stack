import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import {
  applyQueuedRelationships,
  emitEvent,
  enqueueRelationshipWrite,
} from "../../../shared/outbox/index.ts";
import type { EnabledProduct } from "../interfaces/EnabledProduct.ts";
import type { EnableProductsInput } from "../interfaces/EnableProductsInput.ts";
import { toEnabledRelationship } from "../mappers/toEnabledRelationship.ts";
import { findEnabledProducts } from "../repositories/findEnabledProducts.ts";
import { insertEnabledProduct } from "../repositories/insertEnabledProduct.ts";

/**
 * Enables products for a tenant in one transaction: stores a row for each
 * that is not enabled yet, queues the relationship `tenant#enabled_<namespace>`
 * that gives the tenant's principals the product's permissions in SpiceDB
 * and emits `product.enabled` for it. A product that is enabled already
 * changes nothing and emits nothing, so replicas that start together enable
 * a product once. Returns every product enabled for the tenant afterwards.
 * The caller checked that the tenant and the products exist.
 */
export async function enableProducts(
  context: ApplicationContext,
  input: EnableProductsInput,
): Promise<EnabledProduct[]> {
  const { tenantId, products, actor } = input;
  const result = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      let changed = false;
      for (const product of products) {
        const row = await insertEnabledProduct(transaction, { product });
        if (row === undefined) continue;
        changed = true;
        await enqueueRelationshipWrite(transaction, {
          updates: [{ operation: "touch", relationship: toEnabledRelationship({ tenantId, product }) }],
        });
        await emitEvent(transaction, { type: "product.enabled", actor, data: { productId: product } });
      }
      return { changed, enabled: await findEnabledProducts(transaction) };
    },
  });
  if (result.changed) await applyQueuedRelationships(context, { tenantId });
  return result.enabled;
}
