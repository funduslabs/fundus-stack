import { type IResult, ok } from "@fundusstack/core";
import { readCookie, type OperationResult, type RequestError } from "@fundusstack/server";
import { interactionCookieName } from "./interactionCookieName.ts";
import { toSignInResult } from "./toSignInResult.ts";
import { verifySignInMfa } from "./verifySignInMfa.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { VerifySignInMfaRequest } from "../interfaces/VerifySignInMfaRequest.ts";

/**
 * `POST /auth/sign-ins/{id}/verify-mfa`: verifies the second factor and
 * sets the session cookie.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the step was refused.
 */
export async function verifySignInMfaHandler(
  context: RequestContext,
  input: VerifySignInMfaRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const { code, recoveryCode } = input.body.data.attributes;
  const outcome = await verifySignInMfa(context, {
    signInId: input.path.id,
    interactionSecret: readCookie(context.request, interactionCookieName),
    code,
    recoveryCode,
  });
  if (!outcome.isOk) return outcome;
  return ok(toSignInResult(context, { outcome: outcome.value, status: 200 }));
}
