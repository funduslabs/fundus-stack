import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { openMailBatch } from "../services/openMailBatch.ts";
import { DIRECTORY_OPERATIONS } from "../modules/directory/services/DIRECTORY_OPERATIONS.ts";
import { findSetupTenant } from "../modules/tenancy/repositories/findSetupTenant.ts";
import { reissueOwnerInvitationOfTenant } from "../modules/tenancy/services/reissueOwnerInvitationOfTenant.ts";
import type { IWorkContext } from "../interfaces/IWorkContext.ts";

/**
 * The command `send-owner-invitation`: sends the invitation of the owner of
 * the tenant of `platform.setup` again, with a new link to the address the
 * tenant has now, queued for the mail service, which gets it as soon as it
 * is up. Returns what it did, or the reason when it cannot: no such tenant
 * or the owner accepted the invitation.
 *
 * @param context - The work context the invitation is issued in.
 * @returns The message to print, or `invalid_request` with the reason.
 */
export default async function sendOwnerInvitation(
  context: IWorkContext,
): Promise<IResult<string, IRequestError>> {
  const tenant = await findSetupTenant();
  if (tenant === undefined) {
    return err({
      code: "invalid_request",
      detail: "platform.setup has created no tenant. Operators send an invitation again with the API.",
    });
  }
  const mails = await openMailBatch(tenant);
  if (!mails.isOk) return mails;
  const invited = await reissueOwnerInvitationOfTenant(context, {
    directory: DIRECTORY_OPERATIONS,
    mails: mails.value,
    tenant,
    actor: { type: "system" },
  });
  if (!invited.isOk) return invited;
  if (invited.value === undefined) {
    return err({
      code: "invalid_request",
      detail: `${tenant.name} has no open owner invitation: its owner accepted it.`,
    });
  }
  const { invitation } = invited.value;
  return ok(`Queued the owner invitation of ${tenant.name} to ${invitation.email} for the mail service.`);
}
