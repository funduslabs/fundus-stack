import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { INewServiceAccountToken } from "../interfaces/INewServiceAccountToken.ts";
import { identityServiceAccountToken } from "../tables/identityServiceAccountToken.ts";

/**
 * Inserts an access token of a service account into the transaction's tenant.
 *
 * @param transaction - The transaction of the tenant the service account belongs to.
 * @param input - The columns of the new token except its tenant; it holds the token's hash only.
 */
export async function insertServiceAccountToken(
  transaction: ITenantTransaction,
  input: INewServiceAccountToken,
): Promise<void> {
  await transaction.database
    .insert(identityServiceAccountToken)
    .values({ ...input, tenantId: transaction.tenantId });
}
