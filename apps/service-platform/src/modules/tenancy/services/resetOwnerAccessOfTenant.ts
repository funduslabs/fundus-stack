import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { ownerRoleIdOf } from "../../../services/ownerRoleIdOf.ts";
import { findUserByEmail } from "../../../repositories/findUserByEmail.ts";
import { assertTenantChangeable } from "../services/assertTenantChangeable.ts";
import type { IOwnerAccessReset } from "../interfaces/IOwnerAccessReset.ts";
import type { IInviteOwnerArgs } from "../interfaces/IInviteOwnerArgs.ts";
import type { IResetOwnerAccessOfTenantArgs } from "../interfaces/IResetOwnerAccessOfTenantArgs.ts";
import { isActiveTenantOwner } from "./isActiveTenantOwner.ts";
import { queueInvitationMail } from "../../../services/queueInvitationMail.ts";

/** `reason` of the sessions the reset revokes. */
const SESSION_REASON = "owner_access_reset";

/**
 * The break-glass reset of a tenant owner's access, shared
 * by the operation of operators and the server command
 * `reset-owner-access`: an active owner with the address loses every
 * authenticator app, its recovery codes and its sessions and signs in
 * again with an email code; an address without a user is invited as a new
 * owner, and invited again with a new link while that invitation is open,
 * so a repeated reset leaves one invitation. Every reset emits
 * `platform.tenant.owner_access_reset` in the tenant, so its webhooks see
 * it. An invitation is queued with its mail; the caller sends a kept mail after the commit. A user with the
 * address who is no active owner is `409` `not_owner`; a tenant that is
 * being deleted is `409` `conflict`.
 *
 * @param context - The logger and span of the work.
 * @param input - The tenant, the address, the actor and the steps of the other modules.
 * @returns What the reset did, or why it is refused.
 */
export async function resetOwnerAccessOfTenant(
  context: IWorkContext,
  input: IResetOwnerAccessOfTenantArgs,
): Promise<IResult<IOwnerAccessReset, IRequestError>> {
  const { tenant } = input;
  const email = input.email.toLowerCase();
  const user = await withTenantTransaction(context, {
    tenantId: tenant.id,
    work: (transaction) => findUserByEmail(transaction, { email }),
  });
  if (user !== undefined) {
    const owner = await isActiveTenantOwner({ tenantId: tenant.id, userId: user.id });
    if (!owner.isOk) return owner;
    if (!owner.value) {
      return err({
        code: "not_owner",
        detail: "The user with this address is no active owner of the tenant.",
        source: { pointer: "/data/attributes/email" },
      });
    }
  }
  return runTenantTransaction(context, {
    tenantId: tenant.id,
    work: (transaction) => resetInTransaction(context, transaction, { ...input, email, user }),
  });
}

/** In the transaction of the tenant: resets or invites the owner and emits the event. */
async function resetInTransaction(
  context: IWorkContext,
  transaction: ITenantTransaction,
  input: IResetOwnerAccessOfTenantArgs & { readonly user: IUser | undefined },
): Promise<IResult<IOwnerAccessReset, IRequestError>> {
  const { tenant, actor, user, email } = input;
  const changeable = await assertTenantChangeable(transaction);
  if (!changeable.isOk) return changeable;
  const outcome =
    user === undefined
      ? await inviteOwner(context, {
          directory: input.directory,
          mails: input.mails,
          tenant,
          transaction,
          email,
        })
      : await resetOwner(context, { ...input, transaction, userId: user.id });
  if (!outcome.isOk) return outcome;
  const reset = outcome.value;
  await emitEvent(transaction, {
    type: "platform.tenant.owner_access_reset",
    actor,
    data: {
      tenantId: tenant.id,
      ...(reset.kind === "reset"
        ? { userId: reset.userId, deletedFactorIds: reset.deletedFactorIds }
        : { invitationId: reset.invitationId }),
    },
  });
  return outcome;
}

/** Takes the active owner back to signing in with an email code alone. */
async function resetOwner(
  context: IWorkContext,
  input: IResetOwnerAccessOfTenantArgs & {
    readonly transaction: ITenantTransaction;
    readonly userId: string;
  },
): Promise<IResult<IOwnerAccessReset, IRequestError>> {
  const { transaction, userId, actor } = input;
  const deleted = await input.resetUserCredentials(context, {
    transaction,
    userId,
    reason: SESSION_REASON,
    actor,
  });
  return deleted.isOk ? ok({ kind: "reset", userId, deletedFactorIds: deleted.value }) : deleted;
}

/** Invites the address as a new owner of the transaction's tenant, or gives its open owner invitation a new link. */
async function inviteOwner(
  context: IWorkContext,
  input: IInviteOwnerArgs,
): Promise<IResult<IOwnerAccessReset, IRequestError>> {
  const ownerRoleId = await ownerRoleIdOf(context, input);
  if (!ownerRoleId.isOk) return ownerRoleId;
  const reissued = await input.directory.reissueOpenInvitation({
    ...input,
    roleId: ownerRoleId.value,
  });
  if (!reissued.isOk) return reissued;
  const invited =
    reissued.value === undefined
      ? await input.directory.inviteUser({
          ...input,
          roles: [ownerRoleId.value],
          teams: [],
          invitedBy: null,
        })
      : ok(reissued.value);
  if (!invited.isOk) return invited;
  const { name: organizationName, host, defaultLocale: language } = input.tenant;
  const queued = await queueInvitationMail(input.transaction, {
    mails: input.mails,
    ...invited.value,
    language,
    organizationName,
    host,
  });
  if (!queued.isOk) return queued;
  return ok({ kind: "invited", invitationId: invited.value.invitation.id, token: invited.value.token });
}
