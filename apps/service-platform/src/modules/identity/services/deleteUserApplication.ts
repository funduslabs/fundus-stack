import { err, type IResult, ok } from "@fundusstack/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import { readPermittedUser } from "../../../services/readPermittedUser.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { IfMatchCondition } from "../../../interfaces/IfMatchCondition.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { UserApplicationInput } from "../interfaces/UserApplicationInput.ts";
import { endAuthorizations } from "./endAuthorizations.ts";
import { toAuthorizedApplicationResource } from "./toAuthorizedApplicationResource.ts";
import { readUserApplication } from "./readUserApplication.ts";

/**
 * Revokes a user's authorisation of an application: every consent of the
 * user to it, its grants and their tokens, at once, with
 * `platform.authorized_application.revoked` (reason `revoked`). Needs
 * `user#manage_credentials`, which the user and admins with
 * `platform.manage_users` have (`403`); an unknown user or an application
 * the user never authorised is `404`. `If-Match` is not required; when
 * sent, a mismatch is `412` (policy 08 § 8.10 (4)).
 *
 * @param context - The context of the request.
 * @param input - The user, the application and `If-Match`.
 * @returns Nothing, or why the authorisation was not revoked.
 */
export async function deleteUserApplication(
  context: RequestContext,
  input: UserApplicationInput & IfMatchCondition,
): Promise<IResult<void, IRequestError>> {
  const user = await readPermittedUser(context, { userId: input.userId, permission: "manage_credentials" });
  if (!user.isOk) return user;
  const ifMatch = await checkUserApplicationIfMatch(context, input);
  if (!ifMatch.isOk) return ifMatch;
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const ended = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) =>
      endAuthorizations({ transaction, ...input, reason: "revoked", actor: principalActorOf(context) }),
  });
  if (ended.consents.length === 0) return err(notFoundError("The authorized application"));
  return ok(undefined);
}

/**
 * Checks a sent `If-Match` against the authorized application as
 * `getUserApplication` shows it; the consents end in a transaction of their own.
 *
 * @param context - The context of the request.
 * @param input - The user, the application and `If-Match`.
 * @returns Nothing, or the `404` or `412` of the check.
 */
async function checkUserApplicationIfMatch(
  context: RequestContext,
  input: UserApplicationInput & IfMatchCondition,
): Promise<IResult<void, IRequestError>> {
  if (input.ifMatch === undefined) return ok(undefined);
  const authorized = await readUserApplication(context, input);
  if (!authorized.isOk) return authorized;
  return checkIfMatch({
    ifMatch: input.ifMatch,
    currentEtag: computeEtag(toAuthorizedApplicationResource(context, authorized.value)),
  });
}
