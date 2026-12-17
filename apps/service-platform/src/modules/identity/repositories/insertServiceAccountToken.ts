import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import type { NewServiceAccountToken } from "../interfaces/NewServiceAccountToken.ts";
import { identityServiceAccountToken } from "../tables/identityServiceAccountToken.ts";

/**
 * Inserts an access token of a service account into the transaction's tenant.
 */
export async function insertServiceAccountToken(
  transaction: TenantTransaction,
  input: NewServiceAccountToken,
): Promise<void> {
  await transaction.database
    .insert(identityServiceAccountToken)
    .values({ ...input, tenantId: transaction.tenantId });
}
