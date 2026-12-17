import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { MfaFactor } from "../interfaces/MfaFactor.ts";
import type { UpdateMfaFactorInput } from "../interfaces/UpdateMfaFactorInput.ts";
import { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/**
 * Changes an authenticator app and returns it as stored.
 */
export async function updateMfaFactor(
  transaction: TenantTransaction,
  input: UpdateMfaFactorInput,
): Promise<MfaFactor> {
  const [factor] = await transaction.database
    .update(identityMfaFactor)
    .set(input.changes)
    .where(
      and(eq(identityMfaFactor.tenantId, transaction.tenantId), eq(identityMfaFactor.id, input.factorId)),
    )
    .returning();
  if (factor === undefined)
    throw new Error(`Authenticator app ${input.factorId} was not found for the update.`);
  return factor;
}
