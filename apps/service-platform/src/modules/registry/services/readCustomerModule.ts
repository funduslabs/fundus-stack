import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { CustomerModule } from "../interfaces/CustomerModule.ts";
import type { CustomerModuleIdInput } from "../interfaces/CustomerModuleIdInput.ts";
import { findCustomerModule } from "../repositories/findCustomerModule.ts";

/**
 * Reads one customer module of the organization. Needs
 * `platform.manage_modules` (else `403`); a missing one, or one of
 * another organization, is `404`.
 */
export async function readCustomerModule(
  context: RequestContext,
  input: CustomerModuleIdInput,
): Promise<CustomerModule> {
  const tenantId = requestTenantOf(context).id;
  await assertTenantPermission(context, { permission: "platform.manage_modules" });
  const customerModule = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findCustomerModule(transaction, input),
  });
  if (customerModule === undefined) throw notFoundError("The customer module");
  return customerModule;
}
