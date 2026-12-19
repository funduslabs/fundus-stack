import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IIdentityProvider } from "../interfaces/IIdentityProvider.ts";
import type { IIdentityProviderId } from "../interfaces/IIdentityProviderId.ts";
import { identityIdentityProvider } from "../../../tables/identityIdentityProvider.ts";

/**
 * Finds an identity provider of the transaction's tenant.
 *
 * @param transaction - The transaction of the provider's tenant.
 * @param input - The provider to find.
 * @returns The provider, or `undefined` when the tenant has none with that id.
 */
export async function findIdentityProvider(
  transaction: ITenantTransaction,
  input: IIdentityProviderId,
): Promise<IIdentityProvider | undefined> {
  const [provider] = await transaction.database
    .select()
    .from(identityIdentityProvider)
    .where(
      and(
        eq(identityIdentityProvider.tenantId, transaction.tenantId),
        eq(identityIdentityProvider.id, input.identityProviderId),
      ),
    )
    .limit(1);
  return provider;
}
