import { FundusError } from "@fundusstack/core";
import { hashToken } from "../../../shared/crypto/hashToken.ts";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { SignIn } from "../interfaces/SignIn.ts";
import type { SignInRequestInput } from "../interfaces/SignInRequestInput.ts";
import { findSignIn } from "../repositories/findSignIn.ts";

/**
 * Loads a sign-in for the browser that started it: a missing sign-in and
 * one whose interaction cookie does not match are both `404`.
 */
export async function loadSignIn(transaction: TenantTransaction, input: SignInRequestInput): Promise<SignIn> {
  const signIn = await findSignIn(transaction, { signInId: input.signInId });
  if (signIn === undefined || input.interactionSecret === undefined) throw signInNotFound();
  if (signIn.interactionHash !== hashToken(input.interactionSecret)) throw signInNotFound();
  return signIn;
}

/** The `404` of a sign-in this browser cannot see. */
function signInNotFound(): FundusError {
  return new FundusError("not_found", "The sign-in does not exist.", { status: 404 });
}
