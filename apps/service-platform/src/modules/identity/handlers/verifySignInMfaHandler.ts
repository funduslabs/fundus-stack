import { readCookie, type OperationResult } from "@fundusstack/server";
import { interactionCookieName } from "../mappers/interactionCookieName.ts";
import { toSignInResult } from "../mappers/toSignInResult.ts";
import { verifySignInMfa } from "../services/verifySignInMfa.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { VerifySignInMfaRequest } from "../interfaces/VerifySignInMfaRequest.ts";

/**
 * `POST /auth/sign-ins/{id}/verify-mfa`: verifies the second factor and
 * sets the session cookie.
 */
export async function verifySignInMfaHandler(
  context: RequestContext,
  input: VerifySignInMfaRequest,
): Promise<OperationResult> {
  const { code, recoveryCode } = input.body.data.attributes;
  const outcome = await verifySignInMfa(context, {
    signInId: input.path.id,
    interactionSecret: readCookie(context.request, interactionCookieName),
    code,
    recoveryCode,
  });
  return toSignInResult(context, { outcome, status: 200 });
}
