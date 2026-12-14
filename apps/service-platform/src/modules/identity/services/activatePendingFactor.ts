import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ActivateFactorInput } from "../interfaces/ActivateFactorInput.ts";
import { findMfaFactor } from "../repositories/findMfaFactor.ts";
import { activateMfaFactor } from "./activateMfaFactor.ts";

/**
 * Activates the authenticator app being enrolled in a sign-in when the
 * code is its own (`activateMfaFactor`). Returns the recovery codes (shown
 * once), or `undefined` for a wrong or missing code.
 */
export async function activatePendingFactor(
  context: RequestContext,
  input: ActivateFactorInput,
): Promise<readonly string[] | undefined> {
  const { transaction, realm, signIn } = input;
  const factor =
    signIn.pendingFactorId === null
      ? undefined
      : await findMfaFactor(transaction, { factorId: signIn.pendingFactorId });
  if (factor === undefined || input.code === undefined) return undefined;
  const activated = await activateMfaFactor(context, {
    transaction,
    realm,
    factor,
    code: input.code,
    keyRing: input.keyRing,
  });
  return activated?.recoveryCodes;
}
