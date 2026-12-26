import { isUuid } from "@fundusstack/platform-sdk/core";
import type { IManifestSecret } from "@fundusstack/platform-sdk/manifest";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { findCustomerServiceOfAccount } from "../../../repositories/findCustomerServiceOfAccount.ts";
import { findEnabledProduct } from "../../../repositories/findEnabledProduct.ts";
import { findRegisteredProduct } from "../../../services/findRegisteredProduct.ts";

/**
 * The secrets a service declares in its manifest, if the service account is
 * that of a service of the tenant: one enabled for it, named by its slug,
 * or a customer service, named by the UUID of its account.
 *
 * @param transaction - The transaction of the tenant.
 * @param consumer - The service account.
 * @returns The declared secrets, none while no manifest is known; `undefined` when it is no service of the tenant.
 */
export async function declaredSecretsOf(
  transaction: ITenantTransaction,
  consumer: string,
): Promise<readonly IManifestSecret[] | undefined> {
  if (isUuid(consumer)) {
    const service = await findCustomerServiceOfAccount(transaction, { serviceAccountId: consumer });
    // A manifest stored before manifests declared secrets has none.
    return service === undefined ? undefined : (service.manifest?.secrets ?? []);
  }
  if ((await findEnabledProduct(transaction, { product: consumer })) === undefined) return undefined;
  return findRegisteredProduct(consumer)?.manifest?.secrets ?? [];
}
