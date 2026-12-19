import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type IOperationResult, type IRequestError } from "@fundusstack/server";
import { toInvitationResource } from "./toInvitationResource.ts";
import { resendInvitation } from "./resendInvitation.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IResendInvitationRequest } from "../interfaces/IResendInvitationRequest.ts";

/**
 * `POST /organization/invitations/{id}/resend`: mails a new link with a new expiry.
 */
export async function resendInvitationHandler(
  context: IRequestContext,
  input: IResendInvitationRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const invitation = await resendInvitation(context, { invitationId: input.path.id });
  if (!invitation.isOk) return invitation;
  return ok(createResourceResult({ status: 200, resource: toInvitationResource(context, invitation.value) }));
}
