import {
  createRecoveryCode,
  decryptSecret,
  findTotpCounter,
  hashToken,
  normalizeRecoveryCode,
} from "../../../shared/crypto/index.ts";
import { emitEvent } from "../../../shared/outbox/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { setUserMfaEnabled } from "../../directory/index.ts";
import type { ActivateFactorInput } from "../interfaces/ActivateFactorInput.ts";
import { findMfaFactor } from "../repositories/findMfaFactor.ts";
import { insertRecoveryCodes } from "../repositories/insertRecoveryCodes.ts";
import { updateMfaFactor } from "../repositories/updateMfaFactor.ts";
import { eventTypeOf } from "./eventTypeOf.ts";

/** Recovery codes generated per authenticator app. */
const RECOVERY_CODE_COUNT = 10;

/**
 * Activates the authenticator app being enrolled in a sign-in when the
 * code is its own, marks a user `mfaEnabled`, generates its recovery codes and emits
 * `mfa_factor.activated` and `recovery_codes.generated`. Returns the
 * recovery codes (shown once), or `undefined` for a wrong code.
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
  const secret = decryptSecret({ key: context.config.mfa.encryptionKey, value: factor.secret });
  const counter = findTotpCounter({ secret, code: input.code, at: Date.now(), lastUsedCounter: null });
  if (counter === undefined) return undefined;
  await updateMfaFactor(transaction, {
    factorId: factor.id,
    changes: { status: "active", lastUsedCounter: counter, activatedAt: new Date() },
  });
  if (realm.kind === "user")
    await setUserMfaEnabled(transaction, { userId: factor.subjectId, mfaEnabled: true });
  const recoveryCodes = Array.from({ length: RECOVERY_CODE_COUNT }, () => createRecoveryCode());
  await insertRecoveryCodes(transaction, {
    factorId: factor.id,
    subjectId: factor.subjectId,
    codeHashes: recoveryCodes.map((code) => hashToken(normalizeRecoveryCode(code))),
  });
  const actor = { type: "user" as const, id: factor.subjectId };
  await emitEvent(transaction, {
    type: eventTypeOf(realm, "mfa_factor.activated"),
    actor,
    data: { factorId: factor.id },
  });
  await emitEvent(transaction, {
    type: eventTypeOf(realm, "recovery_codes.generated"),
    actor,
    data: { factorId: factor.id },
  });
  return recoveryCodes;
}
