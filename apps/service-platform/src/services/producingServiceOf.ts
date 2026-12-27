import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { withTenantTransaction } from "../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import { findRegisteredProduct } from "./findRegisteredProduct.ts";
import { requestTenantOf } from "./requestTenantOf.ts";
import type { IServiceAccountId } from "../interfaces/IServiceAccountId.ts";
import { findCustomerServiceOfAccount } from "../repositories/findCustomerServiceOfAccount.ts";

/**
 * The slug of the service a service account of the request's tenant belongs
 * to: a service of the installation is its own account, a customer service
 * names one. `undefined` for every other account. It decides nothing; the
 * caller checked the permission.
 *
 * @param context - The request context with the tenant.
 * @param input - The id of the service account.
 * @returns The service's slug or `undefined`, or `not_found` without a tenant.
 */
export async function producingServiceOf(
  context: IRequestContext,
  input: IServiceAccountId,
): Promise<IResult<string | undefined, IRequestError>> {
  const product = findRegisteredProduct(input.serviceAccountId);
  if (product !== undefined) return ok(product.slug);
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const customerService = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => findCustomerServiceOfAccount(transaction, input),
  });
  return ok(customerService?.slug);
}
