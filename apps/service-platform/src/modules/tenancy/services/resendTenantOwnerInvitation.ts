import { FundusError } from "@fundusstack/core";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { readTenant } from "../services/readTenant.ts";
import type { Tenant } from "../../../interfaces/Tenant.ts";
import type { ResendOwnerInvitationInput } from "../interfaces/ResendOwnerInvitationInput.ts";
import { reissueOwnerInvitationOfTenant } from "./reissueOwnerInvitationOfTenant.ts";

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
  const invited = await reissueOwnerInvitationOfTenant(context, {
    directory: input.directory,
    tenantId: tenant.id,
    actor: principalActorOf(context),
  });
  if (invited === undefined) {
    throw new FundusError(
      "conflict",
      "The tenant has no open owner invitation: its owner accepted it. Reset the owner's access instead.",
      { status: 409 },
    );
  }
  await input.directory
    .sendInvitationMail(context, {
      to: invited.invitation.email,
      organizationName: tenant.name,
      host: tenant.host,
      token: invited.token,
    })
    .catch((error: unknown) => {
      context.logger.error("owner invitation mail failed", {
        tenantId: tenant.id,
        error,
      });
    });
  return tenant;
}
