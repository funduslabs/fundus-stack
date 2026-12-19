import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { and, eq } from "drizzle-orm";
import { internalError } from "../../../services/internalError.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ICustomerModule } from "../interfaces/ICustomerModule.ts";
import type { IUpdateCustomerModuleRowArgs } from "../interfaces/IUpdateCustomerModuleRowArgs.ts";
import { registryCustomerModule } from "../tables/registryCustomerModule.ts";

/**
 * Writes changes to a customer module of the transaction's tenant and sets
 * `updated_at`. Returns the module as stored; a row that is
 * gone is `500` `internal`, as the caller locked it before.
 */
export async function updateCustomerModuleRow(
  transaction: ITenantTransaction,
  input: IUpdateCustomerModuleRowArgs,
): Promise<IResult<ICustomerModule, IRequestError>> {
  const [customerModule] = await transaction.database
    .update(registryCustomerModule)
    .set({ ...input.changes, updatedAt: new Date() })
    .where(
      and(
        eq(registryCustomerModule.tenantId, transaction.tenantId),
        eq(registryCustomerModule.id, input.customerModuleId),
      ),
    )
    .returning();
  return customerModule === undefined
    ? err(internalError("The customer module was not updated."))
    : ok(customerModule);
}
