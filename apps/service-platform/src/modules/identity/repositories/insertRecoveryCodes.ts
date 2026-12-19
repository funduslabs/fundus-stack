import { createUuidV7 } from "@fundusstack/core";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IInsertRecoveryCodesArgs } from "../interfaces/IInsertRecoveryCodesArgs.ts";
import { identityRecoveryCode } from "../tables/identityRecoveryCode.ts";

/**
 * Inserts the recovery codes of an authenticator app, as hashes.
 */
export async function insertRecoveryCodes(
  transaction: ITenantTransaction,
  input: IInsertRecoveryCodesArgs,
): Promise<void> {
  await transaction.database.insert(identityRecoveryCode).values(
    input.codeHashes.map((codeHash) => ({
      tenantId: transaction.tenantId,
      id: createUuidV7(),
      factorId: input.factorId,
      subjectId: input.subjectId,
      codeHash,
    })),
  );
}
