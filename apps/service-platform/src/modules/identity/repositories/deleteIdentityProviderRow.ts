import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IIdentityProviderId } from "../interfaces/IIdentityProviderId.ts";
import { identityIdentityProvider } from "../../../tables/identityIdentityProvider.ts";

/**
 * Deletes an identity provider of the transaction's tenant, its encrypted
 * client secret with it.
 *
 * @param transaction - The transaction of the provider's tenant.
 * @param input - The provider to delete.
 */
export async function deleteIdentityProviderRow(
  transaction: ITenantTransaction,
  input: IIdentityProviderId,
): Promise<void> {
  await transaction.database
    .delete(identityIdentityProvider)
    .where(
      and(
        eq(identityIdentityProvider.tenantId, transaction.tenantId),
        eq(identityIdentityProvider.id, input.identityProviderId),
      ),
    );
}
