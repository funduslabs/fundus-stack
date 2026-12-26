import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toInvitationResource } from "./toInvitationResource.ts";
import { resendInvitation } from "./resendInvitation.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IResendInvitationRequest } from "../interfaces/IResendInvitationRequest.ts";

/**
 * `POST /organization/invitations/{id}/resend`: mails a new link with a new expiry.
 *
 * @param context - The request, with the caller and its tenant.
 * @param input - The id of the invitation to send again.
 * @returns The `200` answer with the renewed invitation, or why it was not sent.
 */
export async function resendInvitationHandler(
  context: IRequestContext,
  input: IResendInvitationRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const invitation = await resendInvitation(context, { invitationId: input.path.id });
  if (!invitation.isOk) return invitation;
  return ok(createResourceResult({ status: 200, resource: toInvitationResource(context, invitation.value) }));
}
