import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { toInvitationResource } from "../mappers/toInvitationResource.ts";
import { resendInvitation } from "../services/resendInvitation.ts";

/**
 * `POST /organization/invitations/{id}/resend`: mails a new link with a new expiry.
 */
export const resendInvitationHandler: OperationHandler<"resendInvitation"> = async (context, input) => {
  const invitation = await resendInvitation(context, { invitationId: input.path.id });
  return createResourceResult({ status: 200, resource: toInvitationResource(context, invitation) });
};
