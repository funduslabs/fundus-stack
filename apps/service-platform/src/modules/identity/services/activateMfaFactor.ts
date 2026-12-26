import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { decryptSecret } from "../../../services/decryptSecret.ts";
import { findTotpCounter } from "../../../services/findTotpCounter.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { setUserMfaEnabled } from "../../../repositories/setUserMfaEnabled.ts";
import type { IActivateMfaFactorArgs } from "../interfaces/IActivateMfaFactorArgs.ts";
import type { IActivatedMfaFactor } from "../interfaces/IActivatedMfaFactor.ts";
import { updateMfaFactor } from "../repositories/updateMfaFactor.ts";
import { eventTypeOf } from "./eventTypeOf.ts";
import { generateRecoveryCodes } from "./generateRecoveryCodes.ts";
import { mfaSecretBindingOf } from "./mfaSecretBindingOf.ts";

/**
 * Activates a pending authenticator app when the code is its current one:
 * marks a user `isMfaEnabled`, generates the app's recovery codes and emits
 * `platform.mfa_factor.activated` and `platform.recovery_codes.generated`. Returns the active
 * app with the recovery codes (shown once), or `undefined` for a wrong code.
 *
 * @param context - The context of the request.
 * @param input - The transaction, the realm, the pending app, the code and the key ring.
 * @returns The activated app, `undefined` for a wrong code, or why it failed.
 */
export async function activateMfaFactor(
  context: IRequestContext,
  input: IActivateMfaFactorArgs,
): Promise<IResult<IActivatedMfaFactor | undefined, IRequestError>> {
  const { transaction, realm, factor } = input;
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
    lastUsedCounter: null,
  });
  if (counter === undefined) return ok(undefined);
  const activated = await updateMfaFactor(transaction, {
    factorId: factor.id,
    changes: { status: "active", lastUsedCounter: counter, activatedAt: new Date() },
  });
  if (!activated.isOk) return activated;
  if (realm.kind === "user")
    await setUserMfaEnabled(transaction, { userId: factor.subjectId, isMfaEnabled: true });
  await emitEvent(transaction, {
    type: eventTypeOf(realm, "mfa_factor.activated"),
    actor: { type: "user", id: factor.subjectId },
    data: { factorId: factor.id },
  });
  const recoveryCodes = await generateRecoveryCodes(context, { transaction, realm, factor: activated.value });
  return ok({ factor: activated.value, recoveryCodes });
}
