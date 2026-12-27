import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICustomerService } from "../../../interfaces/ICustomerService.ts";
import type { ICustomerServiceId } from "../interfaces/ICustomerServiceId.ts";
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
  context: IRequestContext,
  input: ICustomerServiceId,
): Promise<IResult<ICustomerService, IRequestError>> {
  const tenantId = await permittedTenantIdOf(context, { permission: "platform.manage_services" });
  if (!tenantId.isOk) return tenantId;
  const customerService = await withTenantTransaction(context, {
    tenantId: tenantId.value,
    work: (transaction) => findCustomerService(transaction, input),
  });
  return customerService === undefined ? err(notFoundError("The customer service")) : ok(customerService);
}
