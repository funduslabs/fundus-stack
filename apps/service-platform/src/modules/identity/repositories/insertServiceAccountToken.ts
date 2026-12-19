import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { INewServiceAccountToken } from "../interfaces/INewServiceAccountToken.ts";
import { identityServiceAccountToken } from "../tables/identityServiceAccountToken.ts";

/**
 * Inserts an access token of a service account into the transaction's tenant.
 */
export async function insertServiceAccountToken(
  transaction: ITenantTransaction,
  input: INewServiceAccountToken,
): Promise<void> {
  await transaction.database
    .insert(identityServiceAccountToken)
    .values({ ...input, tenantId: transaction.tenantId });
}
