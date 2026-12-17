import { readCookie, type OperationResult } from "@fundusstack/server";
import { interactionCookieName } from "./interactionCookieName.ts";
import { toSignInResult } from "./toSignInResult.ts";
import { resendSignInCode } from "./resendSignInCode.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ResendSignInCodeRequest } from "../interfaces/ResendSignInCodeRequest.ts";

/**
 * `POST /auth/sign-ins/{id}/resend-code`: mails a new code.
 */
export async function resendSignInCodeHandler(
  context: RequestContext,
  input: ResendSignInCodeRequest,
): Promise<OperationResult> {
  const outcome = await resendSignInCode(context, {
    signInId: input.path.id,
    interactionSecret: readCookie(context.request, interactionCookieName),
  });
  return toSignInResult(context, { outcome, status: 200 });
}
