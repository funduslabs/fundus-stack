import { type IResult, ok } from "@fundusstack/core";
import { readCookie, type OperationResult, type RequestError } from "@fundusstack/server";
import { interactionCookieName } from "./interactionCookieName.ts";
import { toSignInResult } from "./toSignInResult.ts";
import { resendSignInCode } from "./resendSignInCode.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ResendSignInCodeRequest } from "../interfaces/ResendSignInCodeRequest.ts";

/**
 * `POST /auth/sign-ins/{id}/resend-code`: mails a new code.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the step was refused.
 */
export async function resendSignInCodeHandler(
  context: RequestContext,
  input: ResendSignInCodeRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const outcome = await resendSignInCode(context, {
    signInId: input.path.id,
    interactionSecret: readCookie(context.request, interactionCookieName),
  });
  if (!outcome.isOk) return outcome;
  return ok(toSignInResult(context, { outcome: outcome.value, status: 200 }));
}
