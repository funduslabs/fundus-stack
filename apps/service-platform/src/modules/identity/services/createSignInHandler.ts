import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { toSignInResult } from "./toSignInResult.ts";
import { startSignIn } from "./startSignIn.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateSignInRequest } from "../interfaces/ICreateSignInRequest.ts";

/**
 * `POST /auth/sign-ins`: starts a sign-in and sets the interaction cookie.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the step was refused.
 */
export async function createSignInHandler(
  context: IRequestContext,
  input: ICreateSignInRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const { email, principalType } = input.body.data.attributes;
  const outcome = await startSignIn(context, { email, principalType: principalType ?? "user" });
  if (!outcome.isOk) return outcome;
  return ok(toSignInResult(context, { outcome: outcome.value, status: 201 }));
}
