import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IActivatePendingFactorArgs } from "../interfaces/IActivatePendingFactorArgs.ts";
import { findMfaFactor } from "../repositories/findMfaFactor.ts";
import { activateMfaFactor } from "./activateMfaFactor.ts";

/**
 * Activates the authenticator app being enrolled in a sign-in when the
 * code is its own (`activateMfaFactor`). Returns the recovery codes (shown
 * once), or `undefined` for a wrong or missing code.
 *
 * @param context - The request context the activation runs in.
 * @param input - The transaction, realm and sign-in, the code entered and the key ring of the secret.
 * @returns The recovery codes, `undefined` when nothing was activated, or the error of the activation.
 */
export async function activatePendingFactor(
  context: IRequestContext,
  input: IActivatePendingFactorArgs,
): Promise<IResult<readonly string[] | undefined, IRequestError>> {
  const { transaction, realm, signIn } = input;
  const factor =
    signIn.pendingFactorId === null
      ? undefined
      : await findMfaFactor(transaction, { factorId: signIn.pendingFactorId });
  if (factor === undefined || input.code === undefined) return ok(undefined);
  const activated = await activateMfaFactor(context, {
    transaction,
    realm,
    factor,
    code: input.code,
    keyRing: input.keyRing,
  });
  return activated.isOk ? ok(activated.value?.recoveryCodes) : activated;
}
