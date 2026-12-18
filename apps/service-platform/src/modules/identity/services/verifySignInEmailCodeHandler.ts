import { type IResult, ok } from "@fundusstack/core";
import { readCookie, type OperationResult, type RequestError } from "@fundusstack/server";
import { interactionCookieName } from "./interactionCookieName.ts";
import { toSignInResult } from "./toSignInResult.ts";
import { verifySignInEmailCode } from "./verifySignInEmailCode.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { VerifySignInEmailCodeRequest } from "../interfaces/VerifySignInEmailCodeRequest.ts";

/**
 * `POST /auth/sign-ins/{id}/verify-email-code`: verifies the emailed code;
 * sets the session cookie when the sign-in completes.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the step was refused.
 */
export async function verifySignInEmailCodeHandler(
  context: RequestContext,
  input: VerifySignInEmailCodeRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const outcome = await verifySignInEmailCode(context, {
    signInId: input.path.id,
    interactionSecret: readCookie(context.request, interactionCookieName),
    code: input.body.data.attributes.code,
  });
  if (!outcome.isOk) return outcome;
  return ok(toSignInResult(context, { outcome: outcome.value, status: 200 }));
}
