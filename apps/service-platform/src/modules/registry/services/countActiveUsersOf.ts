import { type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { WorkContext } from "../../../interfaces/WorkContext.ts";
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
  context: WorkContext,
  input: TenantProductInput,
): Promise<IResult<number, IRequestError>> {
  const holders = await holdersOfProduct(input);
  if (!holders.isOk) return holders;
  const active = await withTenantTransaction(context, {
    tenantId: input.tenantId,
    work: (transaction) => listActiveUserIds(transaction, { userIds: holders.value }),
  });
  return ok(active.length);
}
