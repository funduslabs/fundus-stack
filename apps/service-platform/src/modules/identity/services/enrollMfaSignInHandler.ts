import { type IResult, ok } from "@fundusstack/core";
import { readCookie, type IOperationResult, type IRequestError } from "@fundusstack/server";
import { interactionCookieName } from "./interactionCookieName.ts";
import { toSignInResult } from "./toSignInResult.ts";
import { enrollMfaSignIn } from "./enrollMfaSignIn.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { EnrollMfaSignInRequest } from "../interfaces/EnrollMfaSignInRequest.ts";

/**
 * `POST /auth/sign-ins/{id}/enroll-mfa`: adds an authenticator app; its
 * `otpauth://` URI is in `meta.secret`.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the step was refused.
 */
export async function enrollMfaSignInHandler(
  context: RequestContext,
  input: EnrollMfaSignInRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const outcome = await enrollMfaSignIn(context, {
    signInId: input.path.id,
    interactionSecret: readCookie(context.request, interactionCookieName),
    name: input.body.data.attributes.name,
  });
  if (!outcome.isOk) return outcome;
  return ok(toSignInResult(context, { outcome: outcome.value, status: 200 }));
}
