import { hasResourcePermission, notFoundError } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { User } from "../interfaces/User.ts";
import type { UserIdInput } from "../interfaces/UserIdInput.ts";
import { findUserById } from "../repositories/findUserById.ts";

/**
 * Reads one user of the organization: loaded with the tenant filter, then
 * checked (`user#view`); a missing or denied user is `404` (ADR G-0011 §7.4.7).
 */
export async function readUser(context: RequestContext, input: UserIdInput): Promise<User> {
  const tenantId = requestTenantOf(context).id;
  const user = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findUserById(transaction, input),
  });
  const visible =
    user !== undefined &&
    (await hasResourcePermission(context, { resource: { type: "user", id: user.id }, permission: "view" }));
  if (!visible) throw notFoundError("The user");
  return user;
}
