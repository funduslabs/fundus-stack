import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { IUpdateTenantRowArgs } from "../interfaces/IUpdateTenantRowArgs.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";
import { tenantColumns } from "../../../repositories/tenantColumns.ts";
import { internalError } from "../../../services/internalError.ts";

/**
 * Changes a tenant, sets `updatedAt` and returns it as stored; `500`
 * `internal` when the tenant is missing, which its lock rules out.
 *
 * @param transaction - The transaction of the tenant.
 * @param input - The tenant and its changes.
 * @returns The tenant as stored, or why it failed.
 */
export async function updateTenantRow(
  transaction: ITenantTransaction,
  input: IUpdateTenantRowArgs,
): Promise<IResult<ITenant, IRequestError>> {
  const [tenant] = await transaction.database
    .update(tenancyTenant)
    .set({ ...input.changes, updatedAt: new Date() })
    .where(eq(tenancyTenant.id, input.tenantId))
    .returning(tenantColumns());
  if (tenant === undefined)
    return err(internalError(`Tenant ${input.tenantId} was not found for the update.`));
  return ok(tenant);
}
