import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IProductDeletion } from "../../../interfaces/IProductDeletion.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { hasOpenRelationships } from "../../../repositories/hasOpenRelationships.ts";
import { findRegisteredProduct } from "../../../services/findRegisteredProduct.ts";
import { internalError } from "../../../services/internalError.ts";
import { PURGE_DUE_REPEAT_MS } from "../../../constants/PURGE_DUE_REPEAT_MS.ts";
import { deleteProductDeletion } from "../../../repositories/deleteProductDeletion.ts";
import { deleteAddressCertificateAuthoritiesOfService } from "../../../repositories/deleteAddressCertificateAuthoritiesOfService.ts";
import { deleteGatewayRoutesOfService } from "../../../repositories/deleteGatewayRoutesOfService.ts";
import { emitProductPurgeDue } from "../../../services/emitProductPurgeDue.ts";
import { findProductDeletion } from "../../../repositories/findProductDeletion.ts";
import { lockTenantProducts } from "../../../repositories/lockTenantProducts.ts";
import { findEnabledProduct } from "../../../repositories/findEnabledProduct.ts";
import { lockTenantStatus } from "../services/lockTenantStatus.ts";
import type { IDeleteConfirmedProductDataArgs } from "../interfaces/IDeleteConfirmedProductDataArgs.ts";

/** The actor of the events the platform repeats by itself. */
const SYSTEM_ACTOR = { type: "system" } as const;

/**
 * Does the platform's part of the final deletion of a disabled product's data,
 * and only when everything holds: an operator started it, the product had been
 * disabled for 30 days and still is, the product confirmed that it deleted its
 * data, the tenant is not marked for deletion and no relationship change waits
 * in its outbox. Then the tenant's permissions and relationships of the
 * product go, its gateway routes, its certificate authorities of addresses, and the record of the deletion, in one transaction that holds
 * the tenant, so one replica does it. While the confirmation is missing it
 * emits `platform.product.purge_due` again every 24 hours. Every step can be
 * repeated after a failure.
 *
 * @param context - The logger and span of the work.
 * @param input - The tenant, the product and the writes of access.
 * @returns Whether it deleted, or why it failed.
 */
export function deleteConfirmedProductData(
  context: IWorkContext,
  input: IDeleteConfirmedProductDataArgs,
): Promise<IResult<boolean, IRequestError>> {
  return runTenantTransaction(context, {
    tenantId: input.tenantId,
    work: (transaction) => deleteIfConfirmed(transaction, input),
  });
}

/** In the transaction that holds the tenant: deletes when everything holds, and tells whether it did. */
async function deleteIfConfirmed(
  transaction: ITenantTransaction,
  input: IDeleteConfirmedProductDataArgs,
): Promise<IResult<boolean, IRequestError>> {
  const { product } = input;
  // The lock order of an operator's change of the product: the tenant, then its products.
  const status = await lockTenantStatus(transaction);
  // A tenant being deleted loses everything; a mark can still be cancelled.
  if (status !== "active" && status !== "suspended") return ok(false);
  await lockTenantProducts(transaction);
  const deletion = await findProductDeletion(transaction, { product });
  if (!isDeletionDue(deletion)) return ok(false);
  if ((await findEnabledProduct(transaction, { product })) !== undefined) return ok(false);
  if (deletion.confirmedAt === null) {
    await repeatPurgeDue(transaction, { product, status, deletion });
    return ok(false);
  }
  const installed = findRegisteredProduct(product);
  // Without its manifest the platform cannot tell what the product's definitions are.
  if (installed?.manifest === undefined) {
    return err(internalError(`The manifest of the product ${product} is unknown.`));
  }
  if (await hasOpenRelationships(transaction)) return ok(false);
  const access = await input.access.deleteProductAccess({ transaction, product: installed });
  if (!access.isOk) return access;
  // Its rights on folders and its bindings end too, or they would keep secrets from being deleted.
  await input.secrets.removeAccessOfPrincipal(transaction, {
    subjectType: "service_account",
    subjectId: product,
    actor: SYSTEM_ACTOR,
  });
  await deleteGatewayRoutesOfService(transaction, { service: product });
  await deleteAddressCertificateAuthoritiesOfService(transaction, { service: product });
  await deleteProductDeletion(transaction, { product });
  return ok(true);
}

/**
 * Whether an operator started the final deletion and the product has been
 * disabled for the deletion period.
 *
 * @param deletion - The record of the product's deletion, if there is one.
 * @returns Whether the platform's part of the deletion may run.
 */
function isDeletionDue(deletion: IProductDeletion | undefined): deletion is IProductDeletion {
  if (deletion === undefined || deletion.purgeDueAt === null) return false;
  return Date.now() >= deletion.disabledAt.getTime() + usePlatformConfig().durations.deletionPeriod;
}

/**
 * Emits `platform.product.purge_due` again for an active tenant when the
 * last one is older than `PURGE_DUE_REPEAT_MS`.
 *
 * @param transaction - The transaction that holds the tenant.
 * @param input - The product, the status of the tenant and the record of the deletion.
 */
async function repeatPurgeDue(
  transaction: ITenantTransaction,
  input: {
    readonly product: string;
    readonly status: ITenant["status"];
    readonly deletion: IProductDeletion;
  },
): Promise<void> {
  const { product, status, deletion } = input;
  if (status !== "active" || deletion.purgeDueAt === null) return;
  if (Date.now() >= deletion.purgeDueAt.getTime() + PURGE_DUE_REPEAT_MS) {
    await emitProductPurgeDue(transaction, { product, actor: SYSTEM_ACTOR });
  }
}
