import { readCookie, type OperationResult } from "@fundusstack/server";
import { interactionCookieName } from "../mappers/interactionCookieName.ts";
import { toSignInResult } from "../mappers/toSignInResult.ts";
import { verifySignInEmailCode } from "../services/verifySignInEmailCode.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { VerifySignInEmailCodeRequest } from "../interfaces/VerifySignInEmailCodeRequest.ts";

/**
 * `POST /auth/sign-ins/{id}/verify-email-code`: verifies the emailed code;
 * sets the session cookie when the sign-in completes.
 */
export async function verifySignInEmailCodeHandler(
  context: RequestContext,
  input: VerifySignInEmailCodeRequest,
): Promise<OperationResult> {
  const outcome = await verifySignInEmailCode(context, {
    signInId: input.path.id,
    interactionSecret: readCookie(context.request, interactionCookieName),
    code: input.body.data.attributes.code,
  });
  return toSignInResult(context, { outcome, status: 200 });
}
