import { err, type IActor, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkDocumentId, checkIfMatch, type IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IRegisteredProduct } from "../../../interfaces/IRegisteredProduct.ts";
import type { IProductDeletion } from "../../../interfaces/IProductDeletion.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { IUpdateTenantProductArgs } from "../interfaces/IUpdateTenantProductArgs.ts";
import type { ITenantProductView } from "../interfaces/ITenantProductView.ts";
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
import { useProductRegistry } from "../../../clients/useProductRegistry.ts";
import type { ITenantProductAttributes } from "../interfaces/ITenantProductAttributes.ts";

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
 *
 * @param context - The request context.
 * @param input - The tenant, the product, the document and tenancy's checks.
 * @returns The product as it is now, or why the change was refused.
 */
export async function updateTenantProduct(
  context: IRequestContext,
  input: IUpdateTenantProductArgs,
): Promise<IResult<ITenantProductView, IRequestError>> {
  const { tenantId, product, countActiveUsers } = input;
  const document = checkDocumentId({ documentId: input.document.data.id, resourceId: product });
  if (!document.isOk) return document;
  const installed = useProductRegistry().products.find((candidate) => candidate.slug === product);
  if (installed === undefined) return err({ code: "not_found", detail: "The product does not exist." });
  const changed = await runTenantTransaction(context, {
    tenantId,
    work: (transaction) => changeTenantProduct(context, transaction, { change: input, installed }),
  });
  if (!changed.isOk) return changed;
  if (changed.value) await applyQueuedRelationships(context, { tenantId });
  return readTenantProduct(context, { tenantId, product, countActiveUsers });
}

/** The change in the transaction of the tenant; whether the product was switched on or off. */
async function changeTenantProduct(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: { readonly change: IUpdateTenantProductArgs; readonly installed: IRegisteredProduct },
): Promise<IResult<boolean, IRequestError>> {
  const { tenantId, product, ifMatch, document } = input.change;
  const changeable = await input.change.assertChangeable(transaction);
  if (!changeable.isOk) return changeable;
  await lockTenantProducts(transaction);
  const row = await findEnabledProduct(transaction, { product });
  const deletion = await findProductDeletion(transaction, { product });
  const view = { product: input.installed, enabledAt: row?.enabledAt, deletion };
  const fresh = checkIfMatch({ ifMatch: ifMatch ?? "", currentEtag: tenantProductEtagOf(tenantId, view) });
  if (!fresh.isOk) return fresh;
  const attributes = document.data.attributes;
  const allowed = checkDataStatus(attributes, deletion);
  if (!allowed.isOk) return allowed;
  const actor = principalActorOf(context);
  const isEnabled = row !== undefined;
  const started = await startPurgeIfAsked(transaction, { change: input.change, actor, deletion, isEnabled });
  if (!started.isOk) return started;
  const isWanted = attributes.isEnabled;
  if (isWanted === undefined || isWanted === isEnabled) return ok(false);
  await switchProduct(transaction, { product, actor, isWanted });
  return ok(true);
}

/**
 * Starts the final deletion of the product's data (`startProductPurge`)
 * when the document sets `dataStatus: being_deleted` and it has not started.
 *
 * @param transaction - The transaction of the tenant.
 * @param input - The change, the operator, the product's deletion and whether it is enabled.
 * @returns Nothing, or why the deletion cannot start.
 */
async function startPurgeIfAsked(
  transaction: ITenantTransaction,
  input: {
    readonly change: IUpdateTenantProductArgs;
    readonly actor: IActor;
    readonly deletion: IProductDeletion | undefined;
    readonly isEnabled: boolean;
  },
): Promise<IResult<void, IRequestError>> {
  const { product, document, assertDeletable } = input.change;
  if (document.data.attributes.dataStatus !== "being_deleted" || isBeingDeleted(input.deletion)) {
    return ok(undefined);
  }
  const { actor, deletion, isEnabled } = input;
  return startProductPurge(transaction, { product, actor, deletion, isEnabled, assertDeletable });
}

/**
 * Enables or disables the product and queues its SpiceDB relationships.
 *
 * @param transaction - The transaction of the tenant.
 * @param input - The product, the operator and whether the product is to be enabled.
 */
async function switchProduct(
  transaction: ITenantTransaction,
  input: { readonly product: string; readonly actor: IActor; readonly isWanted: boolean },
): Promise<void> {
  const { product, actor, isWanted } = input;
  await (isWanted
    ? enableProducts(transaction, { products: [product], actor })
    : disableProduct(transaction, { product, actor }));
  const switched = isWanted ? { enabled: [product], disabled: [] } : { enabled: [], disabled: [product] };
  await queueEnabledRelationships(transaction, switched);
  await reserveQueuedRelationships(transaction);
}

/** Whether the final deletion of the product's data has started. */
function isBeingDeleted(deletion: IProductDeletion | undefined): boolean {
  return deletion !== undefined && deletion.purgeDueAt !== null;
}

/** The `409` of a change of `isEnabled` or `dataStatus` the state of the product's data does not allow. */
function checkDataStatus(
  attributes: ITenantProductAttributes,
  deletion: IProductDeletion | undefined,
): IResult<void, IRequestError> {
  const isDataBeingDeleted = isBeingDeleted(deletion);
  if (attributes.isEnabled === true && isDataBeingDeleted) {
    return err(
      productDataConflict(
        "The data of the product is being deleted; it can be enabled again once that is done.",
        "isEnabled",
      ),
    );
  }
  if (attributes.dataStatus === "kept" && isDataBeingDeleted) {
    return err(productDataConflict("The final deletion of the data cannot be cancelled."));
  }
  if (attributes.dataStatus === "being_deleted" && !isDataBeingDeleted && attributes.isEnabled === true) {
    return err(productDataConflict("The data of an enabled product is not deleted."));
  }
  return ok(undefined);
}
