import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type IOperationResult, type IRequestError } from "@fundusstack/server";
import { toInvitationResource } from "./toInvitationResource.ts";
import { revokeInvitation } from "./revokeInvitation.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { UpdateInvitationRequest } from "../interfaces/UpdateInvitationRequest.ts";

/**
 * `PATCH /organization/invitations/{id}`: revokes an invitation.
 */
export async function updateInvitationHandler(
  context: RequestContext,
  input: UpdateInvitationRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const invitation = await revokeInvitation(context, {
    invitationId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  if (!invitation.isOk) return invitation;
  return ok(createResourceResult({ status: 200, resource: toInvitationResource(context, invitation.value) }));
}
