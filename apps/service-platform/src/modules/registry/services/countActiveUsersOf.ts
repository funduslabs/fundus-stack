import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import { listActiveUserIds } from "../../../repositories/listActiveUserIds.ts";
import { holdersOfProduct } from "./holdersOfProduct.ts";
import type { ITenantProduct } from "../../../interfaces/ITenantProduct.ts";

/**
 * How many active users of a tenant hold `<slug>.use`, as a number: the
 * users SpiceDB lists for the permission (`holdersOfProduct`) that are
 * active in the database. Never their names; it counts who may use the
 * product, not who did.
 *
 * @param context - The context of the work, for the database transaction.
 * @param input - The tenant and the slug of the product.
 * @returns The number of active users, or the error of asking SpiceDB.
 */
export async function countActiveUsersOf(
  context: IWorkContext,
  input: ITenantProduct,
): Promise<IResult<number, IRequestError>> {
  const holders = await holdersOfProduct(input);
  if (!holders.isOk) return holders;
  const active = await withTenantTransaction(context, {
    tenantId: input.tenantId,
    work: (transaction) => listActiveUserIds(transaction, { userIds: holders.value }),
  });
  return ok(active.length);
}
