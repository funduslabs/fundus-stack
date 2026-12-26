import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { withTenantTransaction } from "../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import { requestTenantOf } from "./requestTenantOf.ts";
import type { ICustomerServiceLookupEntry } from "../interfaces/ICustomerServiceLookupEntry.ts";
import { toCustomerServiceLookupEntry } from "./toCustomerServiceLookupEntry.ts";
import { listAllCustomerServiceRows } from "../repositories/listAllCustomerServiceRows.ts";

/**
 * The customer services of the request's tenant, by slug, for
 * `service-gateway`: where each is, which certificate authority its server
 * certificate has and whether it is active. It checks no permission; the
 * caller (the lookup middleware) has authenticated the request.
 *
 * @param context - The request context with the tenant.
 * @returns The entries of the services, or `not_found` without a tenant.
 */
export async function lookupCustomerServices(
  context: IRequestContext,
): Promise<IResult<readonly ICustomerServiceLookupEntry[], IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const rows = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => listAllCustomerServiceRows(transaction),
  });
  return ok(rows.map(toCustomerServiceLookupEntry));
}
