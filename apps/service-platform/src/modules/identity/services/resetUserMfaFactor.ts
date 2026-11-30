import { FundusError } from "@fundusstack/core";
import { hasResourcePermission, notFoundError } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/index.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { findUserById, type User } from "../../directory/index.ts";
import type { UserFactorInput } from "../interfaces/UserFactorInput.ts";
import { deleteMfaFactor } from "../repositories/deleteMfaFactor.ts";
import { lockMfaFactor } from "../repositories/lockMfaFactor.ts";
import { revokeOpenSessions } from "./revokeOpenSessions.ts";
import { syncUserMfaEnabled } from "./syncUserMfaEnabled.ts";
import { userRealmOf } from "./userRealmOf.ts";
import { withRealmTransaction } from "./withRealmTransaction.ts";

/**
 * Resets an authenticator app of a user who lost the device: deletes it
 * with its recovery codes, revokes the user's sessions (`session.revoked`,
 * `reason` `mfa_reset`) and emits `user.mfa_reset`. Needs `user#manage`
 * (else `404`). One's own app is `409`: removing it goes through `DELETE`,
 * which asks for a recent session. Returns the user as stored.
 */
export async function resetUserMfaFactor(context: RequestContext, input: UserFactorInput): Promise<User> {
  const permitted = await hasResourcePermission(context, {
    resource: { type: "user", id: input.userId },
    permission: "manage",
  });
  if (!permitted) throw notFoundError("The user");
  if (context.principal?.id === input.userId) {
    throw new FundusError("conflict", "Remove your own authenticator app with DELETE instead.", {
      status: 409,
    });
  }
  return withRealmTransaction(context, {
    realm: userRealmOf(context),
    work: async (transaction) => {
      const factor = await lockMfaFactor(transaction, { subjectId: input.userId, factorId: input.factorId });
      if (factor === undefined) throw notFoundError("The authenticator app");
      await deleteMfaFactor(transaction, { factorId: factor.id });
      await syncUserMfaEnabled(context, { transaction, userId: input.userId });
      await revokeOpenSessions(context, { transaction, userId: input.userId, reason: "mfa_reset" });
      await emitEvent(transaction, {
        type: "user.mfa_reset",
        actor: principalActorOf(context),
        data: { userId: input.userId, factorId: factor.id },
      });
      const user = await findUserById(transaction, { userId: input.userId });
      if (user === undefined) throw notFoundError("The user");
      return user;
    },
  });
}
