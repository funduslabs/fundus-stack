import { isUuid } from "@fundusstack/platform-sdk/core";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { findEnabledProduct } from "../../../repositories/findEnabledProduct.ts";
import type { IPrincipalExistsArgs } from "../interfaces/IPrincipalExistsArgs.ts";

/**
 * Whether the tenant has this principal: a user, team or service account of
 * its directory, or a service enabled for it, whose service account has its
 * slug as id.
 *
 * @param context - The context of the request.
 * @param transaction - The transaction of the tenant.
 * @param input - The principal and the directory.
 * @returns `true` when it exists.
 */
export async function principalExists(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: IPrincipalExistsArgs,
): Promise<boolean> {
  const { subjectType: type, subjectId: id } = input.subject;
  if (isUuid(id)) return input.directory.holderExists(context, { transaction, holder: { type, id } });
  return type === "service_account" && (await findEnabledProduct(transaction, { product: id })) !== undefined;
}
