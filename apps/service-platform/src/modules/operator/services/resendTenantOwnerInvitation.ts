import { FundusError } from "@fundusstack/core";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/index.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { ownerRoleIdOf } from "../../access/index.ts";
import { reissueOwnerInvitation, sendInvitationMail } from "../../directory/index.ts";
import { readTenant, type Tenant } from "../../tenancy/index.ts";
import type { ResendOwnerInvitationInput } from "../interfaces/ResendOwnerInvitationInput.ts";

/**
 * Sends the owner invitation of a tenant again (operators): the address
 * the tenant was created with gets a new link and a new expiry, and the
 * old link stops working. Emits `platform.tenant.owner_invitation_resent`
 * and mails the owner. A failed mail is logged and blocks nothing; the
 * invitation can be sent again. An unknown tenant is `404`; a tenant whose
 * owner accepted the invitation is `409`, and its owner's access is reset
 * with `resetTenantOwnerAccess` instead.
 */
export async function resendTenantOwnerInvitation(
  context: RequestContext,
  input: ResendOwnerInvitationInput,
): Promise<Tenant> {
  const tenant = await readTenant(context, input);
  const invited = await withTenantTransaction(context, {
    tenantId: tenant.id,
    work: async (transaction) => {
      const ownerRoleId = await ownerRoleIdOf(context, { transaction });
      const reissued = await reissueOwnerInvitation(context, { transaction, ownerRoleId });
      if (reissued === undefined) return undefined;
      await emitEvent(transaction, {
        type: "platform.tenant.owner_invitation_resent",
        actor: principalActorOf(context),
        data: { tenantId: tenant.id, invitationId: reissued.invitation.id },
      });
      return reissued;
    },
  });
  if (invited === undefined) {
    throw new FundusError(
      "conflict",
      "The tenant has no open owner invitation: its owner accepted it. Reset the owner's access instead.",
      { status: 409 },
    );
  }
  await sendInvitationMail(context, {
    to: invited.invitation.email,
    organizationName: tenant.name,
    host: tenant.host,
    token: invited.token,
  }).catch((error: unknown) => {
    context.logger.error("owner invitation mail failed", {
      tenantId: tenant.id,
      cause: error instanceof Error ? error.message : error,
    });
  });
  return tenant;
}
