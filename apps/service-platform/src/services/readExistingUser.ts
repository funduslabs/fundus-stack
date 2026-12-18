import { toHttpError } from "@fundusstack/server";
import { notFoundError } from "../errors/notFoundError.ts";
import { withTenantTransaction } from "../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../interfaces/RequestContext.ts";
import { requestTenantOf } from "./requestTenantOf.ts";
import type { User } from "../interfaces/User.ts";
import type { UserIdInput } from "../interfaces/UserIdInput.ts";
import { findUserById } from "../repositories/findUserById.ts";

/**
 * Reads one user of the organization, loaded with the tenant filter. An
 * unknown user, one of another organization and a deleted one are `404`.
 */
export async function readExistingUser(context: RequestContext, input: UserIdInput): Promise<User> {
  const tenantId = requestTenantOf(context).id;
  const user = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findUserById(transaction, input),
  });
  if (user === undefined || user.deletedAt !== null) throw toHttpError(notFoundError("The user"));
  return user;
}
