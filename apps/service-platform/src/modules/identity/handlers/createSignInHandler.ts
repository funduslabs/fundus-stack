import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { toSignInResult } from "../mappers/toSignInResult.ts";
import { startSignIn } from "../services/startSignIn.ts";

/**
 * `POST /auth/sign-ins`: starts a sign-in and sets the interaction cookie.
 */
export const createSignInHandler: OperationHandler<"createSignIn"> = async (context, input) => {
  const { email, principalType } = input.body.data.attributes;
  const outcome = await startSignIn(context, { email, principalType: principalType ?? "user" });
  return toSignInResult(context, { outcome, status: 201 });
};
