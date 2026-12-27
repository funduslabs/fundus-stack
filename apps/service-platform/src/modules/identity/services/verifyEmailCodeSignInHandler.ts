import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { readCookie, type IOperationResult, type IRequestError } from "@fundusstack/server-sdk/http";
import { INTERACTION_COOKIE_NAME } from "./INTERACTION_COOKIE_NAME.ts";
import { toSignInResult } from "./toSignInResult.ts";
import { verifyEmailCodeSignIn } from "./verifyEmailCodeSignIn.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IVerifyEmailCodeSignInRequest } from "../interfaces/IVerifyEmailCodeSignInRequest.ts";

/**
 * `POST /auth/sign-ins/{id}/verify-email-code`: verifies the emailed code;
 * sets the session cookie when the sign-in completes.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the step was refused.
 */
export async function verifyEmailCodeSignInHandler(
  context: IRequestContext,
  input: IVerifyEmailCodeSignInRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const outcome = await verifyEmailCodeSignIn(context, {
    signInId: input.path.id,
    interactionSecret: readCookie(context.request, INTERACTION_COOKIE_NAME),
    code: input.body.data.attributes.code,
  });
  if (!outcome.isOk) return outcome;
  return ok(toSignInResult(context, { outcome: outcome.value, status: 200 }));
}
