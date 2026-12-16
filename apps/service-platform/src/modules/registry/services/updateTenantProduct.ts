import { FundusError } from "@fundusstack/core";
import { assertDocumentId, assertIfMatch } from "../../../http/serverReaders.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../shared/outbox/index.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import type { ChangeTenantProductInput } from "../interfaces/ChangeTenantProductInput.ts";
import type { TenantProductView } from "../interfaces/TenantProductView.ts";
import { findEnabledProduct } from "../repositories/findEnabledProduct.ts";
import { lockTenantProducts } from "../repositories/lockTenantProducts.ts";
import { tenantProductEtagOf } from "../mappers/tenantProductEtagOf.ts";
import { disableProduct } from "./disableProduct.ts";
import { enableProducts } from "./enableProducts.ts";
import { queueEnabledRelationships } from "./queueEnabledRelationships.ts";
import { readTenantProduct } from "./readTenantProduct.ts";

/**
 * Enables or disables a product for a tenant (operators), in the
 * transaction that also queues its SpiceDB relationships in the outbox and
 * emits `platform.product.enabled` or `platform.product.disabled` with the
 * operator as actor. The relationships are applied before it returns, so
 * access ends or begins at once. Sending the current value changes nothing
 * and emits nothing. An unknown product is `404` (the caller checked the tenant), a stale
 * `If-Match` `412`, another `data.id` `422`.
 */
export async function updateTenantProduct(
  context: RequestContext,
  input: ChangeTenantProductInput,
): Promise<TenantProductView> {
  const { tenantId, product, countActiveUsers } = input;
  assertDocumentId({ documentId: input.document.data.id, resourceId: product });
  const installed = context.registry.products.find((candidate) => candidate.slug === product);
  if (installed === undefined)
    throw new FundusError("not_found", "The product does not exist.", { status: 404 });
  const wanted = input.document.data.attributes.enabled;
  const changed = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<boolean> => {
      await input.assertChangeable(transaction);
      await lockTenantProducts(transaction);
      const row = await findEnabledProduct(transaction, { product });
      assertIfMatch({
        ifMatch: input.ifMatch ?? "",
        currentEtag: tenantProductEtagOf(tenantId, { product: installed, enabledAt: row?.enabledAt }),
      });
      if (wanted === undefined || wanted === (row !== undefined)) return false;
      const actor = principalActorOf(context);
      if (wanted) {
        await enableProducts(transaction, { products: [product], actor });
        await queueEnabledRelationships(transaction, { enabled: [product], disabled: [] });
      } else {
        await disableProduct(transaction, { product, actor });
        await queueEnabledRelationships(transaction, { enabled: [], disabled: [product] });
      }
      return true;
    },
  });
  if (changed) await applyQueuedRelationships(context, { tenantId });
  return readTenantProduct(context, { tenantId, product, countActiveUsers });
}
