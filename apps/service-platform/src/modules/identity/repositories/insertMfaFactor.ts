import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { MfaFactor } from "../interfaces/MfaFactor.ts";
import type { NewMfaFactor } from "../interfaces/NewMfaFactor.ts";
import { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/**
 * Inserts an authenticator app into the transaction's tenant or operator partition.
 */
export async function insertMfaFactor(
  transaction: TenantTransaction,
  input: NewMfaFactor,
): Promise<MfaFactor> {
  const [factor] = await transaction.database
    .insert(identityMfaFactor)
    .values({ ...input, tenantId: transaction.tenantId })
    .returning();
  if (factor === undefined) throw new Error("The authenticator app was not inserted.");
  return factor;
}
