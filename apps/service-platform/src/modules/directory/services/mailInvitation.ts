import { attempt } from "@fundusstack/core";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { InvitedUser } from "../../../interfaces/InvitedUser.ts";
import { sendInvitationMail } from "./sendInvitationMail.ts";

/**
 * Mails an invitation of the request's organization after its commit,
 * with the link on the host of the request. A failure is logged; the
 * invitation can be resent.
 *
 * @param context - The context of the request.
 * @param input - The invitation and the token of its link.
 * @returns Nothing; the mail is sent or its failure logged.
 */
export async function mailInvitation(context: RequestContext, input: InvitedUser): Promise<void> {
  const tenant = requestTenantOf(context);
  const sent = tenant.isOk
    ? await attempt(() =>
        sendInvitationMail(context, {
          to: input.invitation.email,
          organizationName: tenant.value.name,
          host: context.url.host,
          token: input.token,
        }),
      )
    : tenant;
  if (!sent.isOk)
    context.logger.error("invitation mail failed", { invitationId: input.invitation.id, error: sent.error });
}
