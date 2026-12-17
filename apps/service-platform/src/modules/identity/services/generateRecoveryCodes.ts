import { createRecoveryCode } from "../../../shared/crypto/createRecoveryCode.ts";
import { hashToken } from "../../../shared/crypto/hashToken.ts";
import { normalizeRecoveryCode } from "../../../shared/crypto/normalizeRecoveryCode.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import type { GenerateRecoveryCodesInput } from "../interfaces/GenerateRecoveryCodesInput.ts";
import { deleteRecoveryCodes } from "../repositories/deleteRecoveryCodes.ts";
import { insertRecoveryCodes } from "../repositories/insertRecoveryCodes.ts";
import { eventTypeOf } from "./eventTypeOf.ts";
import { recoveryCodeCount } from "./recoveryCodeCount.ts";

/**
 * Replaces the recovery codes of an authenticator app with new ones,
 * stored as hashes, and emits `platform.recovery_codes.generated`. Returns the codes,
 * which are shown once.
 */
export async function generateRecoveryCodes(
  _context: RequestContext,
  input: GenerateRecoveryCodesInput,
): Promise<string[]> {
  const { transaction, realm, factor } = input;
  const recoveryCodes = Array.from({ length: recoveryCodeCount }, () => createRecoveryCode());
  await deleteRecoveryCodes(transaction, { factorId: factor.id });
  await insertRecoveryCodes(transaction, {
    factorId: factor.id,
    subjectId: factor.subjectId,
    codeHashes: recoveryCodes.map((code) => hashToken(normalizeRecoveryCode(code))),
  });
  await emitEvent(transaction, {
    type: eventTypeOf(realm, "recovery_codes.generated"),
    actor: { type: "user", id: factor.subjectId },
    data: { factorId: factor.id },
  });
  return recoveryCodes;
}
