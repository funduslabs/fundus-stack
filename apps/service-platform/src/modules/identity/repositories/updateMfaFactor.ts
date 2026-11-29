import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { UpdateMfaFactorInput } from "../interfaces/UpdateMfaFactorInput.ts";
import { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/**
 * Changes an authenticator app.
 */
export async function updateMfaFactor(
  transaction: TenantTransaction,
  input: UpdateMfaFactorInput,
): Promise<void> {
  await transaction.database
    .update(identityMfaFactor)
    .set(input.changes)
    .where(
      and(eq(identityMfaFactor.tenantId, transaction.tenantId), eq(identityMfaFactor.id, input.factorId)),
    );
}
