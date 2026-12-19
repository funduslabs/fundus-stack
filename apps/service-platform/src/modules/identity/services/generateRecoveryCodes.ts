import { createRecoveryCode } from "../../../services/createRecoveryCode.ts";
import { hashToken } from "../../../services/hashToken.ts";
import { normalizeRecoveryCode } from "../../../services/normalizeRecoveryCode.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { IGenerateRecoveryCodesArgs } from "../interfaces/IGenerateRecoveryCodesArgs.ts";
import { deleteRecoveryCodes } from "../repositories/deleteRecoveryCodes.ts";
import { insertRecoveryCodes } from "../repositories/insertRecoveryCodes.ts";
import { eventTypeOf } from "./eventTypeOf.ts";
import { RECOVERY_CODE_COUNT } from "./RECOVERY_CODE_COUNT.ts";

/**
 * Replaces the recovery codes of an authenticator app with new ones,
 * stored as hashes, and emits `platform.recovery_codes.generated`. Returns the codes,
 * which are shown once.
 *
 * @param _context - The request context, unused.
 * @param input - The transaction, the realm for the event type and the authenticator app.
 * @returns The new recovery codes in plain text.
 */
export async function generateRecoveryCodes(
  _context: IRequestContext,
  input: IGenerateRecoveryCodesArgs,
): Promise<string[]> {
  const { transaction, realm, factor } = input;
  const recoveryCodes = Array.from({ length: RECOVERY_CODE_COUNT }, () => createRecoveryCode());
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
