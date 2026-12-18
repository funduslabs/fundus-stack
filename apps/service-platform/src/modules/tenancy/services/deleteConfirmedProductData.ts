import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { deletionPeriodMs } from "../../../constants/deletionPeriodMs.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import { hasOpenRelationships } from "../../../repositories/hasOpenRelationships.ts";
import { findRegisteredProduct } from "../../../services/findRegisteredProduct.ts";
import { internalError } from "../../../services/internalError.ts";
import { purgeDueRepeatMs } from "../../../constants/purgeDueRepeatMs.ts";
import { deleteProductDeletion } from "../../../repositories/deleteProductDeletion.ts";
import { deleteGatewayRoutesOfService } from "../../../repositories/deleteGatewayRoutesOfService.ts";
import { emitProductPurgeDue } from "../../../services/emitProductPurgeDue.ts";
import { findProductDeletion } from "../../../repositories/findProductDeletion.ts";
import { lockTenantProducts } from "../../../repositories/lockTenantProducts.ts";
import { findEnabledProduct } from "../../../repositories/findEnabledProduct.ts";
import { lockTenantStatus } from "../services/lockTenantStatus.ts";
import type { DeleteConfirmedProductDataInput } from "../interfaces/DeleteConfirmedProductDataInput.ts";

/** The actor of the events the platform repeats by itself. */
const SYSTEM_ACTOR = { type: "system" } as const;

/**
 * Does the platform's part of the final deletion of a disabled product's data,
 * and only when everything holds: an operator started it, the product had been
 * disabled for 30 days and still is, the product confirmed that it deleted its
 * data, the tenant is not marked for deletion and no relationship change waits
 * in its outbox. Then the tenant's permissions and relationships of the
 * product go, its gateway routes, and the record of the deletion, in one transaction that holds
 * the tenant, so one replica does it. While the confirmation is missing it
 * emits `platform.product.purge_due` again every 24 hours. Every step can be
 * repeated after a failure.
 *
 * @param context - The application context.
 * @param input - The tenant, the product and the writes of access.
 * @returns Whether it deleted, or why it failed.
 */
export function deleteConfirmedProductData(
  context: ApplicationContext,
  input: DeleteConfirmedProductDataInput,
): Promise<IResult<boolean, RequestError>> {
  return runTenantTransaction(context, {
    tenantId: input.tenantId,
    work: (transaction) => deleteIfConfirmed(context, transaction, input),
  });
}

/** In the transaction that holds the tenant: deletes when everything holds, and tells whether it did. */
async function deleteIfConfirmed(
  context: ApplicationContext,
  transaction: TenantTransaction,
  input: DeleteConfirmedProductDataInput,
): Promise<IResult<boolean, RequestError>> {
  const { product } = input;
  // The lock order of an operator's change of the product: the tenant, then its products.
  const status = await lockTenantStatus(transaction);
  // A tenant being deleted loses everything; a mark can still be cancelled.
  if (status !== "active" && status !== "suspended") return ok(false);
  await lockTenantProducts(transaction);
  const deletion = await findProductDeletion(transaction, { product });
  if (deletion === undefined || deletion.purgeDueAt === null) return ok(false);
  if (Date.now() < deletion.disabledAt.getTime() + deletionPeriodMs) return ok(false);
  if ((await findEnabledProduct(transaction, { product })) !== undefined) return ok(false);
  if (deletion.confirmedAt === null) {
    if (status === "active" && Date.now() >= deletion.purgeDueAt.getTime() + purgeDueRepeatMs) {
      await emitProductPurgeDue(transaction, { product, actor: SYSTEM_ACTOR });
    }
    return ok(false);
  }
  const installed = findRegisteredProduct(context, product);
  // Without its manifest the platform cannot tell what the product's definitions are.
  if (installed?.manifest === undefined) {
    return err(internalError(`The manifest of the product ${product} is unknown.`));
  }
  if (await hasOpenRelationships(transaction)) return ok(false);
  const access = await input.access.deleteProductAccess(context, { transaction, product: installed });
  if (!access.isOk) return access;
  await deleteGatewayRoutesOfService(transaction, { service: product });
  await deleteProductDeletion(transaction, { product });
  return ok(true);
}
