import { checkPermission } from "@fundusstack/authz";
import { FundusError } from "@fundusstack/core";
import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import { hasTenantPermission } from "../../../shared/authorization/hasTenantPermission.ts";
import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { permissionNotHeldError } from "../../../shared/authorization/permissionNotHeldError.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { findUserById } from "../../../repositories/findUserById.ts";
import type { User } from "../../../interfaces/User.ts";
import type { UserFactorInput } from "../interfaces/UserFactorInput.ts";
import { deleteMfaFactor } from "../repositories/deleteMfaFactor.ts";
import { lockMfaFactor } from "../repositories/lockMfaFactor.ts";
import { revokeOpenSessions } from "./revokeOpenSessions.ts";
import { syncUserMfaEnabled } from "./syncUserMfaEnabled.ts";
import { userRealmOf } from "./userRealmOf.ts";
import { withRealmTransaction } from "../../../services/withRealmTransaction.ts";
import { unwrapSpiceDb } from "../../../shared/authorization/unwrapSpiceDb.ts";

/**
 * Resets an authenticator app of a user who lost the device: deletes it
 * with its recovery codes, revokes the user's sessions (`platform.session.revoked`,
 * `reason` `mfa_reset`) and emits `platform.user.mfa_reset`. Needs
 * `platform.manage_users` (`403`); only owners reset an owner's app (`403`
 * `permission_not_held`). One's own app is `409`: removing it goes through
 * `DELETE`, which asks for a recent session. Returns the user as stored.
 */
export async function resetUserMfaFactor(context: RequestContext, input: UserFactorInput): Promise<User> {
  await assertTenantPermission(context, { permission: "platform.manage_users" });
  if (context.principal?.id === input.userId) {
    throw new FundusError("conflict", "Remove your own authenticator app with DELETE instead.", {
      status: 409,
    });
  }
  await assertMayResetOwner(context, input.userId);
  return withRealmTransaction(context, {
    realm: userRealmOf(context),
    work: async (transaction) => {
      const factor = await lockMfaFactor(transaction, { subjectId: input.userId, factorId: input.factorId });
      if (factor === undefined) throw notFoundError("The authenticator app");
      await deleteMfaFactor(transaction, { factorId: factor.id });
      await syncUserMfaEnabled(context, { transaction, userId: input.userId });
      await revokeOpenSessions(context, {
        transaction,
        userId: input.userId,
        reason: "mfa_reset",
        actor: principalActorOf(context),
      });
      await emitEvent(transaction, {
        type: "platform.user.mfa_reset",
        actor: principalActorOf(context),
        data: { userId: input.userId, factorId: factor.id },
      });
      const user = await findUserById(transaction, { userId: input.userId });
      if (user === undefined) throw notFoundError("The user");
      return user;
    },
  });
}

/** Throws `403` when the user is an owner and the caller is none: nobody gives themselves an owner's access. */
async function assertMayResetOwner(context: RequestContext, userId: string): Promise<void> {
  const target = unwrapSpiceDb(
    await checkPermission(context, {
      resource: { type: "tenant", id: requestTenantOf(context).id },
      permission: "is_owner",
      subject: { type: "user", id: userId },
      consistency: { kind: "full" },
    }),
  );
  if (!target.allowed || (await hasTenantPermission(context, { permission: "owner" }))) return;
  throw permissionNotHeldError("Only owners reset the authenticator apps of an owner.");
}
