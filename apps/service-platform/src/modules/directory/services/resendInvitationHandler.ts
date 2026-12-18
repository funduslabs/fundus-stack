import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type IOperationResult, type IRequestError } from "@fundusstack/server";
import { toInvitationResource } from "./toInvitationResource.ts";
import { resendInvitation } from "./resendInvitation.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ResendInvitationRequest } from "../interfaces/ResendInvitationRequest.ts";

/**
 * `POST /organization/invitations/{id}/resend`: mails a new link with a new expiry.
 */
export async function resendInvitationHandler(
  context: RequestContext,
  input: ResendInvitationRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const invitation = await resendInvitation(context, { invitationId: input.path.id });
  if (!invitation.isOk) return invitation;
  return ok(createResourceResult({ status: 200, resource: toInvitationResource(context, invitation.value) }));
}
