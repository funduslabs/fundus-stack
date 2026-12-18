import { type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { withTenantTransaction } from "../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../interfaces/RequestContext.ts";
import { findRegisteredProduct } from "./findRegisteredProduct.ts";
import { requestTenantOf } from "./requestTenantOf.ts";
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
): Promise<IResult<string | undefined, RequestError>> {
  const product = findRegisteredProduct(context, input.serviceAccountId);
  if (product !== undefined) return ok(product.slug);
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const customerService = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => findCustomerServiceOfAccount(transaction, input),
  });
  return ok(customerService?.slug);
}
