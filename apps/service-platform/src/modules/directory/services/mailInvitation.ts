import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { InvitedUser } from "../../../interfaces/InvitedUser.ts";
import { sendInvitationMail } from "./sendInvitationMail.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Mails an invitation of the request's organization after its commit,
 * with the link on the host of the request. A failure is logged; the
 * invitation can be resent.
 */
export async function mailInvitation(context: RequestContext, input: InvitedUser): Promise<void> {
  await sendInvitationMail(context, {
    to: input.invitation.email,
    organizationName: orThrowHttpError(requestTenantOf(context)).name,
    host: context.url.host,
    token: input.token,
  }).catch((error: unknown) => {
    context.logger.error("invitation mail failed", { invitationId: input.invitation.id, error });
  });
}
