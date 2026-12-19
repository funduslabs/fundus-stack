import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IMarkRecoveryCodeUsedArgs } from "../interfaces/IMarkRecoveryCodeUsedArgs.ts";
import { identityRecoveryCode } from "../tables/identityRecoveryCode.ts";

/**
 * Spends a recovery code.
 */
export async function markRecoveryCodeUsed(
  transaction: ITenantTransaction,
  input: IMarkRecoveryCodeUsedArgs,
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
