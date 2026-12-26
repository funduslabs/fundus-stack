import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toInvitationResource } from "./toInvitationResource.ts";
import { createInvitation } from "./createInvitation.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateInvitationRequest } from "../interfaces/ICreateInvitationRequest.ts";

/**
 * `POST /organization/invitations`: invites someone by email.
 *
 * @param context - The request, with the inviting caller and its tenant.
 * @param input - The invitation document and the caller's access.
 * @returns The `201` answer with the invitation, or why no invitation was sent.
 */
export async function createInvitationHandler(
  context: IRequestContext,
  input: ICreateInvitationRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const invitation = await createInvitation(context, {
    access: input.access,
    document: input.body,
  });
  if (!invitation.isOk) return invitation;
  return ok(createResourceResult({ status: 201, resource: toInvitationResource(context, invitation.value) }));
}
