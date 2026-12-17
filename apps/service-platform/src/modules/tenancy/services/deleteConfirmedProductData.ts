import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import { deletionPeriodMs } from "../../../shared/deletionPeriodMs.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { hasOpenRelationships } from "../../../shared/outbox/hasOpenRelationships.ts";
import { findRegisteredProduct } from "../../../shared/products/findRegisteredProduct.ts";
import { purgeDueRepeatMs } from "../../../shared/purgeDueRepeatMs.ts";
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
 * emits `platform.product.purge_due` again every 24 hours. Returns whether it
 * deleted. Every step can be repeated after a failure.
 */
export async function deleteConfirmedProductData(
  context: ApplicationContext,
  input: DeleteConfirmedProductDataInput,
): Promise<boolean> {
  const { tenantId, product } = input;
  return withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      // The lock order of an operator's change of the product: the tenant, then its products.
      const status = await lockTenantStatus(transaction);
      // A tenant being deleted loses everything; a mark can still be cancelled.
      if (status !== "active" && status !== "suspended") return false;
      await lockTenantProducts(transaction);
      const deletion = await findProductDeletion(transaction, { product });
      if (deletion === undefined || deletion.purgeDueAt === null) return false;
      if (Date.now() < deletion.disabledAt.getTime() + deletionPeriodMs) return false;
      if ((await findEnabledProduct(transaction, { product })) !== undefined) return false;
      if (deletion.confirmedAt === null) {
        if (status === "active" && Date.now() >= deletion.purgeDueAt.getTime() + purgeDueRepeatMs) {
          await emitProductPurgeDue(transaction, { product, actor: SYSTEM_ACTOR });
        }
        return false;
      }
      const installed = findRegisteredProduct(context, product);
      // Without its manifest the platform cannot tell what the product's definitions are.
      if (installed?.manifest === undefined) {
        throw new Error(`The manifest of the product ${product} is unknown.`);
      }
      if (await hasOpenRelationships(transaction)) return false;
      await input.access.deleteProductAccess(context, { transaction, product: installed });
      await deleteGatewayRoutesOfService(transaction, { service: product });
      await deleteProductDeletion(transaction, { product });
      return true;
    },
  });
}
