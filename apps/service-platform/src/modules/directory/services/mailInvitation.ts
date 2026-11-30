import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { InvitedUser } from "../interfaces/InvitedUser.ts";
import { sendInvitationMail } from "./sendInvitationMail.ts";

/**
 * Mails an invitation of the request's organization after its commit,
 * with the link on the host of the request. A failure is logged; the
 * invitation can be resent.
 */
export async function mailInvitation(context: RequestContext, input: InvitedUser): Promise<void> {
  await sendInvitationMail(context, {
    to: input.invitation.email,
    organizationName: requestTenantOf(context).name,
    host: context.url.host,
    token: input.token,
  }).catch((error: unknown) => {
    context.logger.error("invitation mail failed", {
      invitationId: input.invitation.id,
      cause: error instanceof Error ? error.message : error,
    });
  });
}
