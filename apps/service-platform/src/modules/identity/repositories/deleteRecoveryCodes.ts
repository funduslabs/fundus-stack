import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IFactorId } from "../interfaces/IFactorId.ts";
import { identityRecoveryCode } from "../tables/identityRecoveryCode.ts";

/**
 * Deletes every recovery code of an authenticator app.
 */
export async function deleteRecoveryCodes(transaction: ITenantTransaction, input: IFactorId): Promise<void> {
  await transaction.database
    .delete(identityRecoveryCode)
    .where(
      and(
        eq(identityRecoveryCode.tenantId, transaction.tenantId),
        eq(identityRecoveryCode.factorId, input.factorId),
      ),
    );
}
