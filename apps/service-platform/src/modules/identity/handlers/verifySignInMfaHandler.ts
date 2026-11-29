import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { readCookie } from "../../../http/cookies/readCookie.ts";
import { interactionCookieName } from "../mappers/interactionCookieName.ts";
import { toSignInResult } from "../mappers/toSignInResult.ts";
import { verifySignInMfa } from "../services/verifySignInMfa.ts";

/**
 * `POST /auth/sign-ins/{id}/verify-mfa`: verifies the second factor and
 * sets the session cookie.
 */
export const verifySignInMfaHandler: OperationHandler<"verifySignInMfa"> = async (context, input) => {
  const { code, recoveryCode } = input.body.data.attributes;
  const outcome = await verifySignInMfa(context, {
    signInId: input.path.id,
    interactionSecret: readCookie(context.request, interactionCookieName),
    code,
    recoveryCode,
  });
  return toSignInResult(context, { outcome, status: 200 });
};
