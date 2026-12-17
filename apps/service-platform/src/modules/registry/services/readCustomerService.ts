import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { CustomerService } from "../../../interfaces/CustomerService.ts";
import type { CustomerServiceIdInput } from "../interfaces/CustomerServiceIdInput.ts";
import { findCustomerService } from "../repositories/findCustomerService.ts";

/**
 * Reads one customer service of the organization. Needs
 * `platform.manage_services` (else `403`); a missing one, or one of
 * another organization, is `404`.
 */
export async function readCustomerService(
  context: RequestContext,
  input: CustomerServiceIdInput,
): Promise<CustomerService> {
  const tenantId = requestTenantOf(context).id;
  await assertTenantPermission(context, { permission: "platform.manage_services" });
  const customerService = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findCustomerService(transaction, input),
  });
  if (customerService === undefined) throw notFoundError("The customer service");
  return customerService;
}
