import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { and, eq } from "drizzle-orm";
import { internalError } from "../../../services/internalError.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ICustomerService } from "../../../interfaces/ICustomerService.ts";
import type { IUpdateCustomerServiceRowArgs } from "../interfaces/IUpdateCustomerServiceRowArgs.ts";
import { registryCustomerService } from "../../../tables/registryCustomerService.ts";

/**
 * Writes changes to a customer service of the transaction's tenant and sets
 * `updated_at`. Returns the service as stored; a row that is
 * gone is `500` `internal`, as the caller locked it before.
 */
export async function updateCustomerServiceRow(
  transaction: ITenantTransaction,
  input: IUpdateCustomerServiceRowArgs,
): Promise<IResult<ICustomerService, IRequestError>> {
  const [customerService] = await transaction.database
    .update(registryCustomerService)
    .set({ ...input.changes, updatedAt: new Date() })
    .where(
      and(
        eq(registryCustomerService.tenantId, transaction.tenantId),
        eq(registryCustomerService.id, input.customerServiceId),
      ),
    )
    .returning();
  return customerService === undefined
    ? err(internalError("The customer service was not updated."))
    : ok(customerService);
}
