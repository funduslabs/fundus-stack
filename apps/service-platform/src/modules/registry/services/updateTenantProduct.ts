import { FundusError } from "@fundusstack/core";
import { assertDocumentId } from "../../../services/assertDocumentId.ts";
import { assertIfMatch } from "../../../services/assertIfMatch.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { ChangeTenantProductInput } from "../interfaces/ChangeTenantProductInput.ts";
import type { TenantProductView } from "../interfaces/TenantProductView.ts";
import { findEnabledProduct } from "../../../repositories/findEnabledProduct.ts";
import { findProductDeletion } from "../../../repositories/findProductDeletion.ts";
import { lockTenantProducts } from "../../../repositories/lockTenantProducts.ts";
import { tenantProductEtagOf } from "./tenantProductEtagOf.ts";
import { disableProduct } from "./disableProduct.ts";
import { enableProducts } from "./enableProducts.ts";
import { productDataConflict } from "./productDataConflict.ts";
import { queueEnabledRelationships } from "./queueEnabledRelationships.ts";
import { readTenantProduct } from "./readTenantProduct.ts";
import { startProductPurge } from "./startProductPurge.ts";

/**
 * Enables or disables a product for a tenant (operators), in the
 * transaction that also queues its SpiceDB relationships in the outbox and
 * emits `platform.product.enabled` or `platform.product.disabled` with the
 * operator as actor. The relationships are applied before it returns, so
 * access ends or begins at once. `dataStatus: being_deleted` starts the
 * final deletion of a disabled product's data (`startProductPurge`, `409`
 * before the 30 days are over), which cannot be cancelled: until the data is
 * deleted the product cannot be enabled again (`409`). Sending the current value changes nothing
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
  const { enabled: wanted, dataStatus } = input.document.data.attributes;
  const changed = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<boolean> => {
      await input.assertChangeable(transaction);
      await lockTenantProducts(transaction);
      const row = await findEnabledProduct(transaction, { product });
      const deletion = await findProductDeletion(transaction, { product });
      assertIfMatch({
        ifMatch: input.ifMatch ?? "",
        currentEtag: tenantProductEtagOf(tenantId, {
          product: installed,
          enabledAt: row?.enabledAt,
          deletion,
        }),
      });
      const beingDeleted = deletion !== undefined && deletion.purgeDueAt !== null;
      if (wanted === true && beingDeleted) {
        throw productDataConflict(
          "The data of the product is being deleted; it can be enabled again once that is done.",
          "enabled",
        );
      }
      if (dataStatus === "kept" && beingDeleted) {
        throw productDataConflict("The final deletion of the data cannot be cancelled.");
      }
      const actor = principalActorOf(context);
      if (dataStatus === "being_deleted" && !beingDeleted) {
        if (wanted === true) throw productDataConflict("The data of an enabled product is not deleted.");
        await startProductPurge(transaction, {
          product,
          actor,
          deletion,
          enabled: row !== undefined,
          assertDeletable: input.assertDeletable,
        });
      }
      if (wanted === undefined || wanted === (row !== undefined)) return false;
      if (wanted) {
        await enableProducts(transaction, { products: [product], actor });
        await queueEnabledRelationships(transaction, { enabled: [product], disabled: [] });
      } else {
        await disableProduct(transaction, { product, actor });
        await queueEnabledRelationships(transaction, { enabled: [], disabled: [product] });
      }
      await reserveQueuedRelationships(transaction);
      return true;
    },
  });
  if (changed) await applyQueuedRelationships(context, { tenantId });
  return readTenantProduct(context, { tenantId, product, countActiveUsers });
}
