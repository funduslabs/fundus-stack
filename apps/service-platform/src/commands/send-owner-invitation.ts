import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { sendInvitationMail } from "../modules/directory/services/sendInvitationMail.ts";
import { directoryOperations } from "../modules/directory/services/directoryOperations.ts";
import { findSetupTenant } from "../modules/tenancy/repositories/findSetupTenant.ts";
import { reissueOwnerInvitationOfTenant } from "../modules/tenancy/services/reissueOwnerInvitationOfTenant.ts";
import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";

/**
 * The command `send-owner-invitation`: sends the invitation of the owner of
 * the tenant of `platform.setup` again, with a new link to the address the
 * tenant has now. Returns what it did, or the reason when it cannot:
 * no such tenant, the owner accepted the invitation, or the mail failed.
 */
export default async function sendOwnerInvitation(
  context: ApplicationContext,
): Promise<IResult<string, RequestError>> {
  const tenant = await findSetupTenant(context);
  if (tenant === undefined) {
    return err({
      code: "invalid_request",
      detail: "platform.setup has created no tenant. Operators send an invitation again with the API.",
    });
  }
  const invited = await reissueOwnerInvitationOfTenant(context, {
    directory: directoryOperations,
    tenantId: tenant.id,
    actor: { type: "system" },
  });
  if (!invited.isOk) return invited;
  if (invited.value === undefined) {
    return err({
      code: "invalid_request",
      detail: `${tenant.name} has no open owner invitation: its owner accepted it.`,
    });
  }
  const { invitation, token } = invited.value;
  await sendInvitationMail(context, {
    to: invitation.email,
    organizationName: tenant.name,
    host: tenant.host,
    token,
  });
  return ok(`Sent the owner invitation of ${tenant.name} to ${invitation.email}.`);
}
