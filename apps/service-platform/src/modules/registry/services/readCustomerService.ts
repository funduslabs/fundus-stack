import { toHttpError } from "@fundusstack/server";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { CustomerService } from "../../../interfaces/CustomerService.ts";
import type { CustomerServiceIdInput } from "../interfaces/CustomerServiceIdInput.ts";
import { findCustomerService } from "../repositories/findCustomerService.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Reads one customer service of the organization. Needs
 * `platform.manage_services` (else `403`); a missing one, or one of
 * another organization, is `404`.
 */
export async function readCustomerService(
  context: RequestContext,
  input: CustomerServiceIdInput,
): Promise<CustomerService> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.manage_services" }));
  const customerService = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findCustomerService(transaction, input),
  });
  if (customerService === undefined) throw toHttpError(notFoundError("The customer service"));
  return customerService;
}
