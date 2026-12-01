import { readCookie, type OperationResult } from "@fundusstack/server";
import { interactionCookieName } from "../mappers/interactionCookieName.ts";
import { toSignInResult } from "../mappers/toSignInResult.ts";
import { enrollSignInMfa } from "../services/enrollSignInMfa.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { EnrollSignInMfaRequest } from "../interfaces/EnrollSignInMfaRequest.ts";

/**
 * `POST /auth/sign-ins/{id}/enroll-mfa`: adds an authenticator app; its
 * `otpauth://` URI is in `meta.secret`.
 */
export async function enrollSignInMfaHandler(
  context: RequestContext,
  input: EnrollSignInMfaRequest,
): Promise<OperationResult> {
  const outcome = await enrollSignInMfa(context, {
    signInId: input.path.id,
    interactionSecret: readCookie(context.request, interactionCookieName),
    name: input.body.data.attributes.name,
  });
  return toSignInResult(context, { outcome, status: 200 });
}
