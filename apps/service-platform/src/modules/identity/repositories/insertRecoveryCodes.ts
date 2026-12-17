import { createUuidV7 } from "@fundusstack/core";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { InsertRecoveryCodesInput } from "../interfaces/InsertRecoveryCodesInput.ts";
import { identityRecoveryCode } from "../tables/identityRecoveryCode.ts";

/**
 * Inserts the recovery codes of an authenticator app, as hashes.
 */
export async function insertRecoveryCodes(
  transaction: TenantTransaction,
  input: InsertRecoveryCodesInput,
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
