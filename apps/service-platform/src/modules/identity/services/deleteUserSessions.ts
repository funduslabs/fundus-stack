import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IUserId } from "../interfaces/IUserId.ts";
import { readPermittedUser } from "../../../services/readPermittedUser.ts";
import { revokeOpenSessions } from "./revokeOpenSessions.ts";
import { sessionIdOf } from "./sessionIdOf.ts";

/**
 * Signs a user out everywhere except in the caller's own session ("sign
 * out other devices"); one `platform.session.revoked` per session. Needs
 * `user#manage_credentials`, which the user itself and its admins have
 * (`403`); an unknown user is `404`.
 *
 * @param context - The context of the request.
 * @param input - The user.
 * @returns Nothing, or why the sessions were not revoked.
 */
export async function deleteUserSessions(
  context: IRequestContext,
  input: IUserId,
): Promise<IResult<void, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const user = await readPermittedUser(context, { userId: input.userId, permission: "manage_credentials" });
  if (!user.isOk) return user;
  const keepSessionId = sessionIdOf(context);
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) =>
      revokeOpenSessions(context, {
        transaction,
        userId: input.userId,
        reason: "revoked",
        actor: principalActorOf(context),
        ...(keepSessionId === undefined ? {} : { keepSessionId }),
      }),
  });
}
