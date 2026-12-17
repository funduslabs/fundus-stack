import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { RecoveryCodeIdInput } from "../interfaces/RecoveryCodeIdInput.ts";
import { identityRecoveryCode } from "../tables/identityRecoveryCode.ts";

/**
 * Spends a recovery code.
 */
export async function markRecoveryCodeUsed(
  transaction: TenantTransaction,
  input: RecoveryCodeIdInput,
): Promise<void> {
  await transaction.database
    .update(identityRecoveryCode)
    .set({ usedAt: new Date() })
    .where(
      and(
        eq(identityRecoveryCode.tenantId, transaction.tenantId),
        eq(identityRecoveryCode.id, input.recoveryCodeId),
      ),
    );
}
