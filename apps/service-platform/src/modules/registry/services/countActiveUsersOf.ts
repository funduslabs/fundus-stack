import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { listActiveUserIds } from "../../../repositories/listActiveUserIds.ts";
import { holdersOfProduct } from "./holdersOfProduct.ts";
import type { TenantProductInput } from "../../../interfaces/TenantProductInput.ts";

/**
 * How many active users of a tenant hold `<slug>.use`, as a number: the
 * users SpiceDB lists for the permission (`holdersOfProduct`) that are
 * active in the database. Never their names; it counts who may use the
 * product, not who did.
 */
export async function countActiveUsersOf(
  context: ApplicationContext,
  input: TenantProductInput,
): Promise<number> {
  const holders = await holdersOfProduct(context, input);
  const active = await withTenantTransaction(context, {
    tenantId: input.tenantId,
    work: (transaction) => listActiveUserIds(transaction, { userIds: holders }),
  });
  return active.length;
}
