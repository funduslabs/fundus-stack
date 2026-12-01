import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toInvitationResource } from "../mappers/toInvitationResource.ts";
import { resendInvitation } from "../services/resendInvitation.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ResendInvitationRequest } from "../interfaces/ResendInvitationRequest.ts";

/**
 * `POST /organization/invitations/{id}/resend`: mails a new link with a new expiry.
 */
export async function resendInvitationHandler(
  context: RequestContext,
  input: ResendInvitationRequest,
): Promise<OperationResult> {
  const invitation = await resendInvitation(context, { invitationId: input.path.id });
  return createResourceResult({ status: 200, resource: toInvitationResource(context, invitation) });
}
