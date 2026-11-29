import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { readCookie } from "../../../http/cookies/readCookie.ts";
import { interactionCookieName } from "../mappers/interactionCookieName.ts";
import { toSignInResult } from "../mappers/toSignInResult.ts";
import { verifySignInEmailCode } from "../services/verifySignInEmailCode.ts";

/**
 * `POST /auth/sign-ins/{id}/verify-email-code`: verifies the emailed code;
 * sets the session cookie when the sign-in completes.
 */
export const verifySignInEmailCodeHandler: OperationHandler<"verifySignInEmailCode"> = async (
  context,
  input,
) => {
  const outcome = await verifySignInEmailCode(context, {
    signInId: input.path.id,
    interactionSecret: readCookie(context.request, interactionCookieName),
    code: input.body.data.attributes.code,
  });
  return toSignInResult(context, { outcome, status: 200 });
};
