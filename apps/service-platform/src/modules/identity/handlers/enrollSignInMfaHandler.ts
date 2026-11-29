import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { readCookie } from "../../../http/cookies/readCookie.ts";
import { interactionCookieName } from "../mappers/interactionCookieName.ts";
import { toSignInResult } from "../mappers/toSignInResult.ts";
import { enrollSignInMfa } from "../services/enrollSignInMfa.ts";

/**
 * `POST /auth/sign-ins/{id}/enroll-mfa`: adds an authenticator app; its
 * `otpauth://` URI is in `meta.secret`.
 */
export const enrollSignInMfaHandler: OperationHandler<"enrollSignInMfa"> = async (context, input) => {
  const outcome = await enrollSignInMfa(context, {
    signInId: input.path.id,
    interactionSecret: readCookie(context.request, interactionCookieName),
    name: input.body.data.attributes.name,
  });
  return toSignInResult(context, { outcome, status: 200 });
};
