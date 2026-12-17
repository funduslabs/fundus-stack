import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toInvitationResource } from "./toInvitationResource.ts";
import { createInvitation } from "./createInvitation.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { CreateInvitationRequest } from "../interfaces/CreateInvitationRequest.ts";

/**
 * `POST /organization/invitations`: invites someone by email.
 */
export async function createInvitationHandler(
  context: RequestContext,
  input: CreateInvitationRequest,
): Promise<OperationResult> {
  const invitation = await createInvitation(context, {
    access: input.access,
    document: input.body,
  });
  return createResourceResult({ status: 201, resource: toInvitationResource(context, invitation) });
}
