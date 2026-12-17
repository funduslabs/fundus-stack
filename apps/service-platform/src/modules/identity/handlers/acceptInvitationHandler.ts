import type { OperationResult } from "@fundusstack/server";
import { toSignInResult } from "../mappers/toSignInResult.ts";
import { acceptInvitation } from "../services/acceptInvitation.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { AcceptInvitationRequest } from "../interfaces/AcceptInvitationRequest.ts";

/**
 * `POST /auth/invitations/accept`: accepts an invitation and signs the new user in.
 */
export async function acceptInvitationHandler(
  context: RequestContext,
  input: AcceptInvitationRequest,
): Promise<OperationResult> {
  const outcome = await acceptInvitation(context, {
    token: input.body.data.attributes.token,
    displayName: input.body.data.attributes.displayName,
    acceptInvitationToken: input.acceptInvitationToken,
  });
  return toSignInResult(context, { outcome, status: 201 });
}
