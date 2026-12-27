import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { readCookie, type IOperationResult, type IRequestError } from "@fundusstack/server-sdk/http";
import { INTERACTION_COOKIE_NAME } from "./INTERACTION_COOKIE_NAME.ts";
import { toSignInResult } from "./toSignInResult.ts";
import { enrollMfaSignIn } from "./enrollMfaSignIn.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IEnrollMfaSignInRequest } from "../interfaces/IEnrollMfaSignInRequest.ts";

/**
 * `POST /auth/sign-ins/{id}/enroll-mfa`: adds an authenticator app; its
 * `otpauth://` URI is in `meta.credential`.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the step was refused.
 */
export async function enrollMfaSignInHandler(
  context: IRequestContext,
  input: IEnrollMfaSignInRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const outcome = await enrollMfaSignIn(context, {
    signInId: input.path.id,
    interactionSecret: readCookie(context.request, INTERACTION_COOKIE_NAME),
    name: input.body.data.attributes.name,
  });
  if (!outcome.isOk) return outcome;
  return ok(toSignInResult(context, { outcome: outcome.value, status: 200 }));
}
