import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IFactorId } from "../interfaces/IFactorId.ts";
import { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/**
 * Deletes an authenticator app; its recovery codes go with it (foreign key
 * with `on delete cascade`).
 */
export async function deleteMfaFactor(transaction: ITenantTransaction, input: IFactorId): Promise<void> {
  await transaction.database
    .delete(identityMfaFactor)
    .where(
      and(eq(identityMfaFactor.tenantId, transaction.tenantId), eq(identityMfaFactor.id, input.factorId)),
    );
}
