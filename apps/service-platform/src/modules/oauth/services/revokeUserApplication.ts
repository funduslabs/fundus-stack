import { notFoundError } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { UserApplicationInput } from "../interfaces/UserApplicationInput.ts";
import { endAuthorizations } from "./endAuthorizations.ts";
import { userAllows } from "./userAllows.ts";

/**
 * Revokes a user's authorisation of an application: every consent of the
 * user to it, its grants and their tokens, at once, with
 * `platform.authorized_application.revoked` (reason `revoked`). The user and admins
 * with `platform.manage_users` may; for anyone else, or an application the
 * user never authorised, `404`.
 */
export async function revokeUserApplication(
  context: RequestContext,
  input: UserApplicationInput,
): Promise<void> {
  if (!(await userAllows(context, { userId: input.userId, permission: "manage_credentials" }))) {
    throw notFoundError("The authorized application");
  }
  const ended = await withTenantTransaction(context, {
    tenantId: requestTenantOf(context).id,
    work: (transaction) =>
      endAuthorizations({ transaction, ...input, reason: "revoked", actor: principalActorOf(context) }),
  });
  if (ended.consents.length === 0) throw notFoundError("The authorized application");
}
