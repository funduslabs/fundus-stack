import type { OperationResult } from "@fundusstack/server";
import { toSignInResult } from "../mappers/toSignInResult.ts";
import { startSignIn } from "../services/startSignIn.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { CreateSignInRequest } from "../interfaces/CreateSignInRequest.ts";

/**
 * `POST /auth/sign-ins`: starts a sign-in and sets the interaction cookie.
 */
export async function createSignInHandler(
  context: RequestContext,
  input: CreateSignInRequest,
): Promise<OperationResult> {
  const { email, principalType } = input.body.data.attributes;
  const outcome = await startSignIn(context, { email, principalType: principalType ?? "user" });
  return toSignInResult(context, { outcome, status: 201 });
}
