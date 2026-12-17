import { withTenantTransaction } from "../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../interfaces/RequestContext.ts";
import { requestTenantOf } from "./requestTenantOf.ts";
import type { CustomerServiceLookupEntry } from "../interfaces/CustomerServiceLookupEntry.ts";
import { toCustomerServiceLookupEntry } from "./toCustomerServiceLookupEntry.ts";
import { listAllCustomerServiceRows } from "../repositories/listAllCustomerServiceRows.ts";

/**
 * The customer services of the request's tenant, by slug, for
 * `service-gateway`: where each is, which certificate authority its server
 * certificate has and whether it is active. It checks no permission; the
 * caller (the lookup middleware) has authenticated the request.
 */
export async function lookupCustomerServices(
  context: RequestContext,
): Promise<readonly CustomerServiceLookupEntry[]> {
  const tenantId = requestTenantOf(context).id;
  const rows = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => listAllCustomerServiceRows(transaction),
  });
  return rows.map(toCustomerServiceLookupEntry);
}
