import { checkPermission } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { hasTenantPermission } from "../../../services/hasTenantPermission.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { permissionNotHeldError } from "../../../errors/permissionNotHeldError.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { findUserById } from "../../../repositories/findUserById.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import type { IUserFactor } from "../interfaces/IUserFactor.ts";
import { deleteMfaFactor } from "../repositories/deleteMfaFactor.ts";
import { lockMfaFactor } from "../repositories/lockMfaFactor.ts";
import { revokeOpenSessions } from "./revokeOpenSessions.ts";
import { syncUserMfaEnabled } from "./syncUserMfaEnabled.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";

/**
 * Resets an authenticator app of a user who lost the device: deletes it
 * with its recovery codes, revokes the user's sessions (`platform.session.revoked`,
 * `reason` `mfa_reset`) and emits `platform.user.mfa_reset`. Needs
 * `platform.manage_users` (`403`); only owners reset an owner's app (`403`
 * `permission_not_held`). One's own app is `409`: removing it goes through
 * `DELETE`, which asks for a recent session. Returns the user as stored.
 *
 * @param context - The context of the request.
 * @param input - The user and the app.
 * @returns The user, or why the app was not reset.
 */
export async function resetUserMfaFactor(
  context: IRequestContext,
  input: IUserFactor,
): Promise<IResult<IUser, IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_users" });
  if (!permitted.isOk) return permitted;
  if (context.principal?.id === input.userId) {
    return err({ code: "conflict", detail: "Remove your own authenticator app with DELETE instead." });
  }
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const mayReset = await assertMayResetOwner(context, { tenantId: tenant.value.id, userId: input.userId });
  if (!mayReset.isOk) return mayReset;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => resetInTransaction(context, transaction, input),
  });
}

/** Deletes the app, revokes the user's sessions and returns the user. */
async function resetInTransaction(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: IUserFactor,
): Promise<IResult<IUser, IRequestError>> {
  const factor = await lockMfaFactor(transaction, { subjectId: input.userId, factorId: input.factorId });
  if (factor === undefined) return err(notFoundError("The authenticator app"));
  await deleteMfaFactor(transaction, { factorId: factor.id });
  await syncUserMfaEnabled(context, { transaction, userId: input.userId });
  const revoked = await revokeOpenSessions(context, {
    transaction,
    userId: input.userId,
    reason: "mfa_reset",
    actor: principalActorOf(context),
  });
  if (!revoked.isOk) return revoked;
  await emitEvent(transaction, {
    type: "platform.user.mfa_reset",
    actor: principalActorOf(context),
    data: { userId: input.userId, factorId: factor.id },
  });
  const user = await findUserById(transaction, { userId: input.userId });
  return user === undefined ? err(notFoundError("The user")) : ok(user);
}

/** Refuses with `403` when the user is an owner and the caller is none: nobody gives themselves an owner's access. */
async function assertMayResetOwner(
  context: IRequestContext,
  input: { readonly tenantId: string; readonly userId: string },
): Promise<IResult<void, IRequestError>> {
  const target = await checkPermission(useSpiceDb(), {
    resource: { type: "tenant", id: input.tenantId },
    permission: "is_owner",
    subject: { type: "user", id: input.userId },
    consistency: { kind: "full" },
  });
  if (!target.isOk) return err(spiceDbFailure(target.error));
  if (!target.value.isAllowed) return ok(undefined);
  const owner = await hasTenantPermission(context, { permission: "owner" });
  if (!owner.isOk) return owner;
  if (owner.value) return ok(undefined);
  return err(permissionNotHeldError("Only owners reset the authenticator apps of an owner."));
}
