import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { CustomerModule } from "../interfaces/CustomerModule.ts";
import type { CustomerModuleIdInput } from "../interfaces/CustomerModuleIdInput.ts";
import { findCustomerModule } from "../repositories/findCustomerModule.ts";
import { permittedTenantIdOf } from "./permittedTenantIdOf.ts";

/**
 * Reads one customer module of the organization. Needs
 * `platform.manage_modules` (else `403`); a missing one, or one of
 * another organization, is `404`.
 *
 * @param context - The request context.
 * @param input - The id of the module.
 * @returns The module, or why it is not answered.
 */
export async function readCustomerModule(
  context: RequestContext,
  input: CustomerModuleIdInput,
): Promise<IResult<CustomerModule, IRequestError>> {
  const tenantId = await permittedTenantIdOf(context, { permission: "platform.manage_modules" });
  if (!tenantId.isOk) return tenantId;
  const customerModule = await withTenantTransaction(context, {
    tenantId: tenantId.value,
    work: (transaction) => findCustomerModule(transaction, input),
  });
  return customerModule === undefined ? err(notFoundError("The customer module")) : ok(customerModule);
}
