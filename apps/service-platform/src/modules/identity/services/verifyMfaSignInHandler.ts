import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { readCookie, type IOperationResult, type IRequestError } from "@fundusstack/server-sdk/http";
import { INTERACTION_COOKIE_NAME } from "./INTERACTION_COOKIE_NAME.ts";
import { toSignInResult } from "./toSignInResult.ts";
import { verifyMfaSignIn } from "./verifyMfaSignIn.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IVerifyMfaSignInRequest } from "../interfaces/IVerifyMfaSignInRequest.ts";

/**
 * `POST /auth/sign-ins/{id}/verify-mfa`: verifies the second factor and
 * sets the session cookie.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the step was refused.
 */
export async function verifyMfaSignInHandler(
  context: IRequestContext,
  input: IVerifyMfaSignInRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const { code, recoveryCode } = input.body.data.attributes;
  const outcome = await verifyMfaSignIn(context, {
    signInId: input.path.id,
    interactionSecret: readCookie(context.request, INTERACTION_COOKIE_NAME),
    code,
    recoveryCode,
  });
  if (!outcome.isOk) return outcome;
  return ok(toSignInResult(context, { outcome: outcome.value, status: 200 }));
}
