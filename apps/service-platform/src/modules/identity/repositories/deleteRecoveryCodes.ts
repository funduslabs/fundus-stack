import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IFactorId } from "../interfaces/IFactorId.ts";
import { identityRecoveryCode } from "../tables/identityRecoveryCode.ts";

/**
 * Deletes every recovery code of an authenticator app.
 *
 * @param transaction - The transaction of the tenant or operator partition the app belongs to.
 * @param input - The id of the app whose codes are deleted.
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
