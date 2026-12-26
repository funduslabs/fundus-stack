import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { toSignInResult } from "./toSignInResult.ts";
import { signInRequestProblemOf } from "./signInRequestProblemOf.ts";
import { startSignIn } from "./startSignIn.ts";
import { startSsoSignIn } from "./startSsoSignIn.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateSignInRequest } from "../interfaces/ICreateSignInRequest.ts";

/**
 * `POST /auth/sign-ins`: starts a sign-in with an emailed code, or a single
 * sign-on whose authorization request is in `meta.redirectUri`, and sets
 * the interaction cookie.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the step was refused.
 */
export async function createSignInHandler(
  context: IRequestContext,
  input: ICreateSignInRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const { attributes } = input.body.data;
  const problem = signInRequestProblemOf(attributes);
  if (problem !== undefined) return err(problem);
  const { email, principalType, identityProviderId, returnTo } = attributes;
  const outcome =
    identityProviderId !== undefined
      ? await startSsoSignIn(context, { identityProviderId, ...(returnTo === undefined ? {} : { returnTo }) })
      : await startSignIn(context, { email: email ?? "", principalType: principalType ?? "user" });
  if (!outcome.isOk) return outcome;
  return ok(toSignInResult(context, { outcome: outcome.value, status: 201 }));
}
