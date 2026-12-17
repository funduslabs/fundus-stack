import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { FactorIdInput } from "../interfaces/FactorIdInput.ts";
import { identityRecoveryCode } from "../tables/identityRecoveryCode.ts";

/**
 * Deletes every recovery code of an authenticator app.
 */
export async function deleteRecoveryCodes(
  transaction: TenantTransaction,
  input: FactorIdInput,
): Promise<void> {
  await transaction.database
    .delete(identityRecoveryCode)
    .where(
      and(
        eq(identityRecoveryCode.tenantId, transaction.tenantId),
        eq(identityRecoveryCode.factorId, input.factorId),
      ),
    );
}
