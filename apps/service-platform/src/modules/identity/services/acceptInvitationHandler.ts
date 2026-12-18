import { type IResult, ok } from "@fundusstack/core";
import type { OperationResult, RequestError } from "@fundusstack/server";
import { toSignInResult } from "./toSignInResult.ts";
import { acceptInvitation } from "./acceptInvitation.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { AcceptInvitationRequest } from "../interfaces/AcceptInvitationRequest.ts";

/**
 * `POST /auth/invitations/accept`: accepts an invitation and signs the new user in.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the step was refused.
 */
export async function acceptInvitationHandler(
  context: RequestContext,
  input: AcceptInvitationRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const outcome = await acceptInvitation(context, {
    token: input.body.data.attributes.token,
    displayName: input.body.data.attributes.displayName,
    acceptInvitationToken: input.acceptInvitationToken,
  });
  if (!outcome.isOk) return outcome;
  return ok(toSignInResult(context, { outcome: outcome.value, status: 201 }));
}
