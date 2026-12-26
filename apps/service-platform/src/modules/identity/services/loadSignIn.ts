import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { hashToken } from "../../../services/hashToken.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISignIn } from "../interfaces/ISignIn.ts";
import type { ISignInRequest } from "../interfaces/ISignInRequest.ts";
import { findSignIn } from "../repositories/findSignIn.ts";

/** The `404` of a sign-in this browser cannot see. */
const SIGN_IN_NOT_FOUND: IRequestError = {
  code: "not_found",
  detail: "The sign-in does not exist.",
} as const;

/**
 * Loads a sign-in for the browser that started it: a missing sign-in and
 * one whose interaction cookie does not match are both `404`.
 *
 * @param transaction - The transaction of the realm.
 * @param input - The sign-in and the secret of the interaction cookie.
 * @returns The sign-in, or the `404`.
 */
export async function loadSignIn(
  transaction: ITenantTransaction,
  input: ISignInRequest,
): Promise<IResult<ISignIn, IRequestError>> {
  const signIn = await findSignIn(transaction, { signInId: input.signInId });
  if (signIn === undefined || input.interactionSecret === undefined) return err(SIGN_IN_NOT_FOUND);
  if (signIn.interactionHash !== hashToken(input.interactionSecret)) return err(SIGN_IN_NOT_FOUND);
  return ok(signIn);
}
