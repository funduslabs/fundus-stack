import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { decryptSecret } from "../../../services/decryptSecret.ts";
import { findTotpCounter } from "../../../services/findTotpCounter.ts";
import { hashToken } from "../../../services/hashToken.ts";
import { normalizeRecoveryCode } from "../../../services/normalizeRecoveryCode.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICheckMfaCodeArgs } from "../interfaces/ICheckMfaCodeArgs.ts";
import { findUnusedRecoveryCode } from "../repositories/findUnusedRecoveryCode.ts";
import { listActiveMfaFactors } from "../repositories/listActiveMfaFactors.ts";
import { markRecoveryCodeUsed } from "../repositories/markRecoveryCodeUsed.ts";
import { updateMfaFactor } from "../repositories/updateMfaFactor.ts";
import { mfaSecretBindingOf } from "./mfaSecretBindingOf.ts";

/**
 * Checks a code of any active authenticator app of a user or operator, or
 * one of their unused recovery codes. An accepted authenticator code
 * cannot be used again; an accepted recovery code is spent.
 *
 * @param context - The context of the request.
 * @param input - The transaction, the subject, the key ring and the code.
 * @returns Whether the code was accepted, or why it could not be checked.
 */
export async function checkMfaCode(
  context: IRequestContext,
  input: ICheckMfaCodeArgs,
): Promise<IResult<boolean, IRequestError>> {
  if (input.code !== undefined) return checkAuthenticatorCode(context, { ...input, code: input.code });
  if (input.recoveryCode === undefined) return ok(false);
  const recoveryCodeId = await findUnusedRecoveryCode(input.transaction, {
    subjectId: input.subjectId,
    codeHash: hashToken(normalizeRecoveryCode(input.recoveryCode)),
  });
  if (recoveryCodeId === undefined) return ok(false);
  await markRecoveryCodeUsed(input.transaction, { recoveryCodeId });
  return ok(true);
}

/** Checks a TOTP code against every active authenticator app and records the step it used. */
async function checkAuthenticatorCode(
  _context: IRequestContext,
  input: ICheckMfaCodeArgs & { readonly code: string },
): Promise<IResult<boolean, IRequestError>> {
  const factors = await listActiveMfaFactors(input.transaction, { subjectId: input.subjectId });
  for (const factor of factors) {
    const secret = decryptSecret({
      keyRing: input.keyRing,
      ciphertext: factor.secret,
      associatedData: mfaSecretBindingOf(factor.tenantId, factor.id),
    });
    if (!secret.isOk) return secret;
    const counter = findTotpCounter({
      secret: secret.value,
      code: input.code,
      at: Date.now(),
      lastUsedCounter: factor.lastUsedCounter,
    });
    if (counter === undefined) continue;
    const updated = await updateMfaFactor(input.transaction, {
      factorId: factor.id,
      changes: { lastUsedCounter: counter },
    });
    return updated.isOk ? ok(true) : updated;
  }
  return ok(false);
}
