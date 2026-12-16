import { notFoundError } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import { readPermittedUser } from "../../directory/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { UserApplicationInput } from "../interfaces/UserApplicationInput.ts";
import { endAuthorizations } from "./endAuthorizations.ts";

/**
 * Revokes a user's authorisation of an application: every consent of the
 * user to it, its grants and their tokens, at once, with
 * `platform.authorized_application.revoked` (reason `revoked`). Needs
 * `user#manage_credentials`, which the user and admins with
 * `platform.manage_users` have (`403`); an unknown user or an application
 * the user never authorised is `404`.
 */
export async function revokeUserApplication(
  context: RequestContext,
  input: UserApplicationInput,
): Promise<void> {
  await readPermittedUser(context, { userId: input.userId, permission: "manage_credentials" });
  const ended = await withTenantTransaction(context, {
    tenantId: requestTenantOf(context).id,
    work: (transaction) =>
      endAuthorizations({ transaction, ...input, reason: "revoked", actor: principalActorOf(context) }),
  });
  if (ended.consents.length === 0) throw notFoundError("The authorized application");
}
