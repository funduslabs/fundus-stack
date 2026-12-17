import { withTenantTransaction } from "../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../shared/interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../shared/products/findRegisteredProduct.ts";
import { requestTenantOf } from "../shared/requestTenantOf.ts";
import type { ServiceAccountIdInput } from "../interfaces/ServiceAccountIdInput.ts";
import { findCustomerServiceOfAccount } from "../repositories/findCustomerServiceOfAccount.ts";

/**
 * The slug of the service a service account of the request's tenant belongs
 * to: a service of the installation is its own account, a customer service
 * names one. `undefined` for every other account. It decides nothing; the
 * caller checked the permission.
 */
export async function producingServiceOf(
  context: RequestContext,
  input: ServiceAccountIdInput,
): Promise<string | undefined> {
  const product = findRegisteredProduct(context, input.serviceAccountId);
  if (product !== undefined) return product.slug;
  const customerService = await withTenantTransaction(context, {
    tenantId: requestTenantOf(context).id,
    work: (transaction) => findCustomerServiceOfAccount(transaction, input),
  });
  return customerService?.slug;
}
