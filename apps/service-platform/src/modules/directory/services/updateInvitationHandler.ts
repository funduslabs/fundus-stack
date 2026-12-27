import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toInvitationResource } from "./toInvitationResource.ts";
import { revokeInvitation } from "./revokeInvitation.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IUpdateInvitationRequest } from "../interfaces/IUpdateInvitationRequest.ts";

/**
 * `PATCH /organization/invitations/{id}`: revokes an invitation.
 *
 * @param context - The request, with the caller and its tenant.
 * @param input - The id of the invitation, the change document and its expected version (`If-Match`).
 * @returns The `200` answer with the revoked invitation, or why it was not changed.
 */
export async function updateInvitationHandler(
  context: IRequestContext,
  input: IUpdateInvitationRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const invitation = await revokeInvitation(context, {
    invitationId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  if (!invitation.isOk) return invitation;
  return ok(createResourceResult({ status: 200, resource: toInvitationResource(context, invitation.value) }));
}
