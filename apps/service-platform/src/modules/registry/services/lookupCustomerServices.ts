import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { CustomerServiceLookupEntry } from "../interfaces/CustomerServiceLookupEntry.ts";
import { toCustomerServiceLookupEntry } from "../mappers/toCustomerServiceLookupEntry.ts";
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
