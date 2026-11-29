import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { readCookie } from "../../../http/cookies/readCookie.ts";
import { interactionCookieName } from "../mappers/interactionCookieName.ts";
import { toSignInResult } from "../mappers/toSignInResult.ts";
import { resendSignInCode } from "../services/resendSignInCode.ts";

/**
 * `POST /auth/sign-ins/{id}/resend-code`: mails a new code.
 */
export const resendSignInCodeHandler: OperationHandler<"resendSignInCode"> = async (context, input) => {
  const outcome = await resendSignInCode(context, {
    signInId: input.path.id,
    interactionSecret: readCookie(context.request, interactionCookieName),
  });
  return toSignInResult(context, { outcome, status: 200 });
};
