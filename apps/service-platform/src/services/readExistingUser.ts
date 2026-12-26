import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../errors/notFoundError.ts";
import { withTenantTransaction } from "../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import { requestTenantOf } from "./requestTenantOf.ts";
import type { IUser } from "../interfaces/IUser.ts";
import type { IUserId } from "../interfaces/IUserId.ts";
import { findUserById } from "../repositories/findUserById.ts";

/**
 * Reads one user of the organization, loaded with the tenant filter. An
 * unknown user, one of another organization and a deleted one are `404`.
 *
 * @param context - The request context with the tenant.
 * @param input - The id of the user.
 * @returns The user, or `not_found`.
 */
export async function readExistingUser(
  context: IRequestContext,
  input: IUserId,
): Promise<IResult<IUser, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const user = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => findUserById(transaction, input),
  });
  if (user === undefined || user.deletedAt !== null) return err(notFoundError("The user"));
  return ok(user);
}
