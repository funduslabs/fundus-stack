import { toHttpError } from "@fundusstack/server";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { CustomerModule } from "../interfaces/CustomerModule.ts";
import type { CustomerModuleIdInput } from "../interfaces/CustomerModuleIdInput.ts";
import { findCustomerModule } from "../repositories/findCustomerModule.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Reads one customer module of the organization. Needs
 * `platform.manage_modules` (else `403`); a missing one, or one of
 * another organization, is `404`.
 */
export async function readCustomerModule(
  context: RequestContext,
  input: CustomerModuleIdInput,
): Promise<CustomerModule> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.manage_modules" }));
  const customerModule = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findCustomerModule(transaction, input),
  });
  if (customerModule === undefined) throw toHttpError(notFoundError("The customer module"));
  return customerModule;
}
