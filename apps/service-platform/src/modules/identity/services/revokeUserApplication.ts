import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import { readPermittedUser } from "../../../services/readPermittedUser.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { UserApplicationInput } from "../interfaces/UserApplicationInput.ts";
import { endAuthorizations } from "./endAuthorizations.ts";

import { computeEtag, toHttpError } from "@fundusstack/server";
import { assertIfMatch } from "../../../services/assertIfMatch.ts";
import type { IfMatchCondition } from "../../../interfaces/IfMatchCondition.ts";
import { toAuthorizedApplicationResource } from "./toAuthorizedApplicationResource.ts";
import { readUserApplication } from "./readUserApplication.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";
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
  orThrowHttpError(
    await readPermittedUser(context, { userId: input.userId, permission: "manage_credentials" }),
  );
  if (input.ifMatch !== undefined) {
    // Read as `getUserApplication` shows it; the consents end in a transaction of their own.
    const authorized = await readUserApplication(context, input);
    assertIfMatch({
      ifMatch: input.ifMatch,
      currentEtag: computeEtag(toAuthorizedApplicationResource(context, authorized)),
    });
  }
  const ended = await withTenantTransaction(context, {
    tenantId: orThrowHttpError(requestTenantOf(context)).id,
    work: (transaction) =>
      endAuthorizations({ transaction, ...input, reason: "revoked", actor: principalActorOf(context) }),
  });
  if (ended.consents.length === 0) throw toHttpError(notFoundError("The authorized application"));
}
