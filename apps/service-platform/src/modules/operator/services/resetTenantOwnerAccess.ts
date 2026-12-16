import { FundusError } from "@fundusstack/core";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/index.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { ownerRoleIdOf } from "../../access/index.ts";
import { findUserByEmail, inviteUser, sendInvitationMail } from "../../directory/index.ts";
import { resetUserCredentials } from "../../identity/index.ts";
import { assertTenantChangeable, readTenant, type Tenant } from "../../tenancy/index.ts";
import type { OwnerAccessReset } from "../interfaces/OwnerAccessReset.ts";
import type { OwnerAccessResetInput } from "../interfaces/OwnerAccessResetInput.ts";
import type { OwnerInvitationInput } from "../interfaces/OwnerInvitationInput.ts";
import { isActiveTenantOwner } from "./isActiveTenantOwner.ts";

/** `reason` of the sessions the reset revokes. */
const SESSION_REASON = "owner_access_reset";

/**
 * The operator's break-glass reset (ADR G-0012 §3) for a tenant whose
 * owners can no longer sign in: an active owner with the address loses
 * every authenticator app, its recovery codes and its sessions and signs
 * in again with an email code; an address without a user is invited as a
 * new owner. Emits `platform.tenant.owner_access_reset` in the tenant,
 * without the operator's free-text reason, so its webhooks see it. An unknown tenant is
 * `404`; a user with the address who is no active owner is `409`
 * `not_owner`; a tenant that is being deleted is `409` `conflict`.
 */
export async function resetTenantOwnerAccess(
  context: RequestContext,
  input: OwnerAccessResetInput,
): Promise<Tenant> {
  const tenant = await readTenant(context, input);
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
  const reset = await withTenantTransaction(context, {
    tenantId: tenant.id,
    work: async (transaction): Promise<OwnerAccessReset> => {
      await assertTenantChangeable(transaction);
      const outcome: OwnerAccessReset =
        user === undefined
          ? await inviteOwner(context, { transaction, email })
          : { kind: "reset", userId: user.id };
      const factorIds =
        user === undefined
          ? []
          : await resetUserCredentials(context, { transaction, userId: user.id, reason: SESSION_REASON });
      await emitEvent(transaction, {
        type: "platform.tenant.owner_access_reset",
        actor: principalActorOf(context),
        data: {
          tenantId: tenant.id,
          ...(outcome.kind === "reset"
            ? { userId: outcome.userId, deletedFactorIds: factorIds }
            : { invitationId: outcome.invitationId }),
        },
      });
      return outcome;
    },
  });
  if (reset.kind === "invited") {
    await sendInvitationMail(context, {
      to: email,
      organizationName: tenant.name,
      host: tenant.host,
      token: reset.token,
    }).catch((error: unknown) => {
      context.logger.error("owner invitation mail failed", {
        tenantId: tenant.id,
        error,
      });
    });
  }
  return tenant;
}

/** Invites the address as a new owner of the transaction's tenant. */
async function inviteOwner(context: RequestContext, input: OwnerInvitationInput): Promise<OwnerAccessReset> {
  const ownerRoleId = await ownerRoleIdOf(context, input);
  const invited = await inviteUser(context, { ...input, roles: [ownerRoleId], teams: [], invitedBy: null });
  return { kind: "invited", invitationId: invited.invitation.id, token: invited.token };
}
