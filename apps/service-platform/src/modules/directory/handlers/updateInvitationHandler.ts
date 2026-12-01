import { createResourceResult } from "@fundusstack/server";
import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { toInvitationResource } from "../mappers/toInvitationResource.ts";
import { revokeInvitation } from "../services/revokeInvitation.ts";

/**
 * `PATCH /organization/invitations/{id}`: revokes an invitation.
 */
export const updateInvitationHandler: OperationHandler<"updateInvitation"> = async (context, input) => {
  const invitation = await revokeInvitation(context, {
    invitationId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  return createResourceResult({ status: 200, resource: toInvitationResource(context, invitation) });
};
