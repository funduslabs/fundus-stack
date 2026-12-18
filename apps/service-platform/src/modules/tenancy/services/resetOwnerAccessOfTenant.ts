import { FundusError } from "@fundusstack/core";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { ownerRoleIdOf } from "../../../services/ownerRoleIdOf.ts";
import { findUserByEmail } from "../../../repositories/findUserByEmail.ts";
import { assertTenantChangeable } from "../services/assertTenantChangeable.ts";
import type { OwnerAccessReset } from "../interfaces/OwnerAccessReset.ts";
import type { OwnerInvitationInput } from "../interfaces/OwnerInvitationInput.ts";
import type { TenantOwnerAccessResetInput } from "../interfaces/TenantOwnerAccessResetInput.ts";
import { isActiveTenantOwner } from "./isActiveTenantOwner.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/** `reason` of the sessions the reset revokes. */
const SESSION_REASON = "owner_access_reset";

/**
 * The break-glass reset of a tenant owner's access (ADR G-0012 §3), shared
 * by the operation of operators and the server command
 * `reset-owner-access`: an active owner with the address loses every
 * authenticator app, its recovery codes and its sessions and signs in
 * again with an email code; an address without a user is invited as a new
 * owner, and invited again with a new link while that invitation is open,
 * so a repeated reset leaves one invitation. Every reset emits
 * `platform.tenant.owner_access_reset` in the tenant, so its webhooks see
 * it. The caller mails an invitation after the commit. A user with the
 * address who is no active owner is `409` `not_owner`; a tenant that is
 * being deleted is `409` `conflict`.
 */
export async function resetOwnerAccessOfTenant(
  context: ApplicationContext,
  input: TenantOwnerAccessResetInput,
): Promise<OwnerAccessReset> {
  const { tenant, actor } = input;
  const email = input.email.toLowerCase();
  const user = await withTenantTransaction(context, {
    tenantId: tenant.id,
    work: (transaction) => findUserByEmail(transaction, { email }),
  });
  if (user !== undefined && !(await isActiveTenantOwner(context, { tenantId: tenant.id, userId: user.id }))) {
    throw new FundusError("not_owner", "The user with this address is no active owner of the tenant.", {
      status: 409,
      details: { source: { pointer: "/data/attributes/email" } },
    });
  }
  return withTenantTransaction(context, {
    tenantId: tenant.id,
    work: async (transaction): Promise<OwnerAccessReset> => {
      await assertTenantChangeable(transaction);
      const outcome: OwnerAccessReset =
        user === undefined
          ? await inviteOwner(context, { directory: input.directory, transaction, email })
          : {
              kind: "reset",
              userId: user.id,
              deletedFactorIds: await input.resetUserCredentials(context, {
                transaction,
                userId: user.id,
                reason: SESSION_REASON,
                actor,
              }),
            };
      await emitEvent(transaction, {
        type: "platform.tenant.owner_access_reset",
        actor,
        data: {
          tenantId: tenant.id,
          ...(outcome.kind === "reset"
            ? { userId: outcome.userId, deletedFactorIds: outcome.deletedFactorIds }
            : { invitationId: outcome.invitationId }),
        },
      });
      return outcome;
    },
  });
}

/** Invites the address as a new owner of the transaction's tenant, or gives its open owner invitation a new link. */
async function inviteOwner(
  context: ApplicationContext,
  input: OwnerInvitationInput,
): Promise<OwnerAccessReset> {
  const ownerRoleId = orThrowHttpError(await ownerRoleIdOf(context, input));
  const invited =
    (await input.directory.reissueOpenInvitation(context, { ...input, roleId: ownerRoleId })) ??
    (await input.directory.inviteUser(context, {
      ...input,
      roles: [ownerRoleId],
      teams: [],
      invitedBy: null,
    }));
  return { kind: "invited", invitationId: invited.invitation.id, token: invited.token };
}
