import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { toSignInResult } from "./toSignInResult.ts";
import { acceptInvitation } from "./acceptInvitation.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateInvitationAcceptanceRequest } from "../interfaces/ICreateInvitationAcceptanceRequest.ts";

/**
 * `POST /auth/invitation-acceptances`: accepts an invitation and signs the new user in.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the step was refused.
 */
export async function createInvitationAcceptanceHandler(
  context: IRequestContext,
  input: ICreateInvitationAcceptanceRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const outcome = await acceptInvitation(context, {
    token: input.body.data.attributes.token,
    displayName: input.body.data.attributes.displayName,
    acceptInvitationToken: input.acceptInvitationToken,
  });
  if (!outcome.isOk) return outcome;
  return ok(toSignInResult(context, { outcome: outcome.value, status: 201 }));
}
