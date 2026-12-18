import { decryptSecret } from "../../../services/decryptSecret.ts";
import { findTotpCounter } from "../../../services/findTotpCounter.ts";
import { hashToken } from "../../../services/hashToken.ts";
import { normalizeRecoveryCode } from "../../../services/normalizeRecoveryCode.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { CheckMfaCodeInput } from "../interfaces/CheckMfaCodeInput.ts";
import { findUnusedRecoveryCode } from "../repositories/findUnusedRecoveryCode.ts";
import { listActiveMfaFactors } from "../repositories/listActiveMfaFactors.ts";
import { markRecoveryCodeUsed } from "../repositories/markRecoveryCodeUsed.ts";
import { updateMfaFactor } from "../repositories/updateMfaFactor.ts";
import { mfaSecretBindingOf } from "./mfaSecretBindingOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Checks a code of any active authenticator app of a user or operator, or
 * one of their unused recovery codes. An accepted authenticator code
 * cannot be used again; an accepted recovery code is spent.
 */
export async function checkMfaCode(context: RequestContext, input: CheckMfaCodeInput): Promise<boolean> {
  if (input.code !== undefined) return checkAuthenticatorCode(context, { ...input, code: input.code });
  if (input.recoveryCode === undefined) return false;
  const recoveryCodeId = await findUnusedRecoveryCode(input.transaction, {
    subjectId: input.subjectId,
    codeHash: hashToken(normalizeRecoveryCode(input.recoveryCode)),
  });
  if (recoveryCodeId === undefined) return false;
  await markRecoveryCodeUsed(input.transaction, { recoveryCodeId });
  return true;
}

/** Checks a TOTP code against every active authenticator app and records the step it used. */
async function checkAuthenticatorCode(
  context: RequestContext,
  input: CheckMfaCodeInput & { readonly code: string },
): Promise<boolean> {
  const factors = await listActiveMfaFactors(input.transaction, { subjectId: input.subjectId });
  for (const factor of factors) {
    const secret = orThrowHttpError(
      decryptSecret({
        keyRing: input.keyRing,
        ciphertext: factor.secret,
        associatedData: mfaSecretBindingOf(factor.tenantId, factor.id),
      }),
    );
    const counter = findTotpCounter({
      secret,
      code: input.code,
      at: Date.now(),
      lastUsedCounter: factor.lastUsedCounter,
    });
    if (counter === undefined) continue;
    await updateMfaFactor(input.transaction, { factorId: factor.id, changes: { lastUsedCounter: counter } });
    return true;
  }
  return false;
}
