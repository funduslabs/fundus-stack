import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { FactorIdInput } from "../interfaces/FactorIdInput.ts";
import { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/**
 * Deletes an authenticator app; its recovery codes go with it (foreign key
 * with `on delete cascade`).
 */
export async function deleteMfaFactor(transaction: TenantTransaction, input: FactorIdInput): Promise<void> {
  await transaction.database
    .delete(identityMfaFactor)
    .where(
      and(eq(identityMfaFactor.tenantId, transaction.tenantId), eq(identityMfaFactor.id, input.factorId)),
    );
}
