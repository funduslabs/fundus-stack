import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { FactorIdInput } from "../interfaces/FactorIdInput.ts";
import type { MfaFactor } from "../interfaces/MfaFactor.ts";
import { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/**
 * Finds an authenticator app by id.
 */
export async function findMfaFactor(
  transaction: TenantTransaction,
  input: FactorIdInput,
): Promise<MfaFactor | undefined> {
  const [factor] = await transaction.database
    .select()
    .from(identityMfaFactor)
    .where(
      and(eq(identityMfaFactor.tenantId, transaction.tenantId), eq(identityMfaFactor.id, input.factorId)),
    )
    .limit(1);
  return factor;
}
