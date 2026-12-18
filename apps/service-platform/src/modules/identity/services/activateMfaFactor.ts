import { decryptSecret } from "../../../services/decryptSecret.ts";
import { findTotpCounter } from "../../../services/findTotpCounter.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { setUserMfaEnabled } from "../../../repositories/setUserMfaEnabled.ts";
import type { ActivateMfaFactorInput } from "../interfaces/ActivateMfaFactorInput.ts";
import type { ActivatedMfaFactor } from "../interfaces/ActivatedMfaFactor.ts";
import { updateMfaFactor } from "../repositories/updateMfaFactor.ts";
import { eventTypeOf } from "./eventTypeOf.ts";
import { generateRecoveryCodes } from "./generateRecoveryCodes.ts";
import { mfaSecretBindingOf } from "./mfaSecretBindingOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Activates a pending authenticator app when the code is its current one:
 * marks a user `mfaEnabled`, generates the app's recovery codes and emits
 * `platform.mfa_factor.activated` and `platform.recovery_codes.generated`. Returns the active
 * app with the recovery codes (shown once), or `undefined` for a wrong code.
 */
export async function activateMfaFactor(
  context: RequestContext,
  input: ActivateMfaFactorInput,
): Promise<ActivatedMfaFactor | undefined> {
  const { transaction, realm, factor } = input;
  const secret = orThrowHttpError(
    decryptSecret({
      keyRing: input.keyRing,
      ciphertext: factor.secret,
      associatedData: mfaSecretBindingOf(factor.tenantId, factor.id),
    }),
  );
  const counter = findTotpCounter({ secret, code: input.code, at: Date.now(), lastUsedCounter: null });
  if (counter === undefined) return undefined;
  const activated = await updateMfaFactor(transaction, {
    factorId: factor.id,
    changes: { status: "active", lastUsedCounter: counter, activatedAt: new Date() },
  });
  if (realm.kind === "user")
    await setUserMfaEnabled(transaction, { userId: factor.subjectId, mfaEnabled: true });
  await emitEvent(transaction, {
    type: eventTypeOf(realm, "mfa_factor.activated"),
    actor: { type: "user", id: factor.subjectId },
    data: { factorId: factor.id },
  });
  const recoveryCodes = await generateRecoveryCodes(context, { transaction, realm, factor: activated });
  return { factor: activated, recoveryCodes };
}
