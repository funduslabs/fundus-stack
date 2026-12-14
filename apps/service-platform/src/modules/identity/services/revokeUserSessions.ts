import { hasResourcePermission, notFoundError } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { UserIdInput } from "../interfaces/UserIdInput.ts";
import { revokeOpenSessions } from "./revokeOpenSessions.ts";
import { sessionIdOf } from "./sessionIdOf.ts";

/**
 * Signs a user out everywhere except in the caller's own session ("sign
 * out other devices"); one `platform.session.revoked` per session. Needs
 * `user#manage_credentials` (the user itself or an admin), else `404`.
 */
export async function revokeUserSessions(context: RequestContext, input: UserIdInput): Promise<void> {
  const tenantId = requestTenantOf(context).id;
  const permitted = await hasResourcePermission(context, {
    resource: { type: "user", id: input.userId },
    permission: "manage_credentials",
  });
  if (!permitted) throw notFoundError("The user");
  const keepSessionId = sessionIdOf(context);
  await withTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      revokeOpenSessions(context, {
        transaction,
        userId: input.userId,
        reason: "revoked",
        ...(keepSessionId === undefined ? {} : { keepSessionId }),
      }),
  });
}
