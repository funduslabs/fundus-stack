import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { deleteAddressCertificateAuthoritiesOfService } from "../../../repositories/deleteAddressCertificateAuthoritiesOfService.ts";
import { deleteGatewayRoutesOfService } from "../../../repositories/deleteGatewayRoutesOfService.ts";
import { deleteProductDeletion } from "../../../repositories/deleteProductDeletion.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { listTenantIds } from "../../../repositories/listTenantIds.ts";
import { lockTenantProducts } from "../../../repositories/lockTenantProducts.ts";
import { runAsTenant } from "../../../repositories/runAsTenant.ts";
import type { IDeleteTenantsProductArgs } from "../interfaces/IDeleteTenantsProductArgs.ts";
import { deleteEnabledProduct } from "../repositories/deleteEnabledProduct.ts";

/** The actor of the events of what the platform deletes by itself. */
const SYSTEM_ACTOR = { type: "system" } as const;

/**
 * Deletes what every tenant holds of a product removed from the
 * installation, each tenant in a transaction of its own: that it is enabled
 * (with `platform.product.disabled`, which also ends the delegations to its
 * service), its permissions in roles and given directly, the rights and
 * bindings of its service account in the secret store, its gateway routes
 * and certificate authorities of addresses, and the wait for the deletion of its data, which it can no longer
 * confirm. A tenant that is being deleted is left alone. The relationships
 * of the product are the caller's.
 *
 * @param context - The logger and span of the work.
 * @param input - The connection of the refresh, the slug of the product and the writes of the other modules.
 */
export async function deleteTenantsProduct(
  context: IWorkContext,
  input: IDeleteTenantsProductArgs,
): Promise<void> {
  for (const tenantId of await listTenantIds(input.database)) {
    await input.database.transaction((database) =>
      runAsTenant(context, {
        database,
        tenantId,
        work: (transaction) => deleteTenantProduct(transaction, input),
      }),
    );
  }
}

/** Deletes what the transaction's tenant holds of the product, unless the tenant may not be changed. */
async function deleteTenantProduct(
  transaction: ITenantTransaction,
  { product, operations }: IDeleteTenantsProductArgs,
): Promise<void> {
  if (!(await operations.isTenantChangeable(transaction))) return;
  await lockTenantProducts(transaction);
  const enabled = await deleteEnabledProduct(transaction, { product });
  if (enabled !== undefined) {
    await emitEvent(transaction, {
      type: "platform.product.disabled",
      actor: SYSTEM_ACTOR,
      data: { productId: product },
    });
  }
  await operations.access.deleteProductPermissionRows(transaction, { product });
  await operations.secrets.removeAccessOfPrincipal(transaction, {
    subjectType: "service_account",
    subjectId: product,
    actor: SYSTEM_ACTOR,
  });
  await deleteGatewayRoutesOfService(transaction, { service: product });
  await deleteAddressCertificateAuthoritiesOfService(transaction, { service: product });
  await deleteProductDeletion(transaction, { product });
}
