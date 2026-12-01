import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { toSignInResult } from "../mappers/toSignInResult.ts";
import { acceptInvitation } from "../services/acceptInvitation.ts";

/**
 * `POST /auth/invitations/accept`: accepts an invitation and signs the new user in.
 */
export const acceptInvitationHandler: OperationHandler<"acceptInvitation"> = async (context, input) => {
  const outcome = await acceptInvitation(context, {
    token: input.body.token,
    displayName: input.body.displayName,
  });
  return toSignInResult(context, { outcome, status: 201 });
};
