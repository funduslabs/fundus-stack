import { type IResult, ok } from "@fundusstack/core";
import { readCookie, type IOperationResult, type IRequestError } from "@fundusstack/server";
import { interactionCookieName } from "./interactionCookieName.ts";
import { toSignInResult } from "./toSignInResult.ts";
import { resendCodeSignIn } from "./resendCodeSignIn.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IResendCodeSignInRequest } from "../interfaces/IResendCodeSignInRequest.ts";

/**
 * `POST /auth/sign-ins/{id}/resend-code`: mails a new code.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the step was refused.
 */
export async function resendCodeSignInHandler(
  context: IRequestContext,
  input: IResendCodeSignInRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const outcome = await resendCodeSignIn(context, {
    signInId: input.path.id,
    interactionSecret: readCookie(context.request, interactionCookieName),
  });
  if (!outcome.isOk) return outcome;
  return ok(toSignInResult(context, { outcome: outcome.value, status: 200 }));
}
