import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toInvitationResource } from "../mappers/toInvitationResource.ts";
import { revokeInvitation } from "../services/revokeInvitation.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { UpdateInvitationRequest } from "../interfaces/UpdateInvitationRequest.ts";

/**
 * `PATCH /organization/invitations/{id}`: revokes an invitation.
 */
export async function updateInvitationHandler(
  context: RequestContext,
  input: UpdateInvitationRequest,
): Promise<OperationResult> {
  const invitation = await revokeInvitation(context, {
    invitationId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  return createResourceResult({ status: 200, resource: toInvitationResource(context, invitation) });
}
