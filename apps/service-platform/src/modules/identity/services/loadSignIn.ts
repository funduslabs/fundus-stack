import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { hashToken } from "../../../services/hashToken.ts";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import type { SignIn } from "../interfaces/SignIn.ts";
import type { SignInRequestInput } from "../interfaces/SignInRequestInput.ts";
import { findSignIn } from "../repositories/findSignIn.ts";

/** The `404` of a sign-in this browser cannot see. */
const signInNotFound: IRequestError = { code: "not_found", detail: "The sign-in does not exist." } as const;

/**
 * Loads a sign-in for the browser that started it: a missing sign-in and
 * one whose interaction cookie does not match are both `404`.
 *
 * @param transaction - The transaction of the realm.
 * @param input - The sign-in and the secret of the interaction cookie.
 * @returns The sign-in, or the `404`.
 */
export async function loadSignIn(
  transaction: TenantTransaction,
  input: SignInRequestInput,
): Promise<IResult<SignIn, IRequestError>> {
  const signIn = await findSignIn(transaction, { signInId: input.signInId });
  if (signIn === undefined || input.interactionSecret === undefined) return err(signInNotFound);
  if (signIn.interactionHash !== hashToken(input.interactionSecret)) return err(signInNotFound);
  return ok(signIn);
}
