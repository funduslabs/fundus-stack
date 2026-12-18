import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { UserIdInput } from "../interfaces/UserIdInput.ts";
import { readPermittedUser } from "../../../services/readPermittedUser.ts";
import { revokeOpenSessions } from "./revokeOpenSessions.ts";
import { sessionIdOf } from "./sessionIdOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Signs a user out everywhere except in the caller's own session ("sign
 * out other devices"); one `platform.session.revoked` per session. Needs
 * `user#manage_credentials`, which the user itself and its admins have
 * (`403`); an unknown user is `404`.
 */
export async function revokeUserSessions(context: RequestContext, input: UserIdInput): Promise<void> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  orThrowHttpError(
    await readPermittedUser(context, { userId: input.userId, permission: "manage_credentials" }),
  );
  const keepSessionId = sessionIdOf(context);
  await withTenantTransaction(context, {
    tenantId,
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
