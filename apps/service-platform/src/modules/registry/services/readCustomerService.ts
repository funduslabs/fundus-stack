import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { CustomerService } from "../../../interfaces/CustomerService.ts";
import type { CustomerServiceIdInput } from "../interfaces/CustomerServiceIdInput.ts";
import { findCustomerService } from "../repositories/findCustomerService.ts";
import { permittedTenantIdOf } from "./permittedTenantIdOf.ts";

/**
 * Reads one customer service of the organization. Needs
 * `platform.manage_services` (else `403`); a missing one, or one of
 * another organization, is `404`.
 *
 * @param context - The request context.
 * @param input - The id of the service.
 * @returns The service, or why it is not answered.
 */
export async function readCustomerService(
  context: RequestContext,
  input: CustomerServiceIdInput,
): Promise<IResult<CustomerService, IRequestError>> {
  const tenantId = await permittedTenantIdOf(context, { permission: "platform.manage_services" });
  if (!tenantId.isOk) return tenantId;
  const customerService = await withTenantTransaction(context, {
    tenantId: tenantId.value,
    work: (transaction) => findCustomerService(transaction, input),
  });
  return customerService === undefined ? err(notFoundError("The customer service")) : ok(customerService);
}
