import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import { readPermittedUser } from "../../../services/readPermittedUser.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { UserApplicationInput } from "../interfaces/UserApplicationInput.ts";
import { endAuthorizations } from "./endAuthorizations.ts";

import { computeEtag } from "@fundusstack/server";
import { assertIfMatch } from "../../../http/serverReaders.ts";
import type { IfMatchCondition } from "../../../shared/interfaces/IfMatchCondition.ts";
import { toAuthorizedApplicationResource } from "../mappers/toAuthorizedApplicationResource.ts";
import { readUserApplication } from "./readUserApplication.ts";
/**
 * Revokes a user's authorisation of an application: every consent of the
 * user to it, its grants and their tokens, at once, with
 * `platform.authorized_application.revoked` (reason `revoked`). Needs
 * `user#manage_credentials`, which the user and admins with
 * `platform.manage_users` have (`403`); an unknown user or an application
 * the user never authorised is `404`. `If-Match` is not required; when
 * sent, a mismatch is `412` (policy 08 § 8.10 (4)).
 */
export async function revokeUserApplication(
  context: RequestContext,
  input: UserApplicationInput & IfMatchCondition,
): Promise<void> {
  await readPermittedUser(context, { userId: input.userId, permission: "manage_credentials" });
  if (input.ifMatch !== undefined) {
    // Read as `getUserApplication` shows it; the consents end in a transaction of their own.
    const authorized = await readUserApplication(context, input);
    assertIfMatch({
      ifMatch: input.ifMatch,
      currentEtag: computeEtag(toAuthorizedApplicationResource(context, authorized)),
    });
  }
  const ended = await withTenantTransaction(context, {
    tenantId: requestTenantOf(context).id,
    work: (transaction) =>
      endAuthorizations({ transaction, ...input, reason: "revoked", actor: principalActorOf(context) }),
  });
  if (ended.consents.length === 0) throw notFoundError("The authorized application");
}
