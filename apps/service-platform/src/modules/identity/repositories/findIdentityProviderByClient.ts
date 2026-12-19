import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IFindIdentityProviderByClientArgs } from "../interfaces/IFindIdentityProviderByClientArgs.ts";
import type { IIdentityProvider } from "../interfaces/IIdentityProvider.ts";
import { identityIdentityProvider } from "../../../tables/identityIdentityProvider.ts";

/**
 * Finds the identity provider of the transaction's tenant with an issuer and client id.
 *
 * @param transaction - The transaction of the tenant.
 * @param input - The issuer and the client id.
 * @returns The provider, or `undefined` when the tenant has none with that client.
 */
export async function findIdentityProviderByClient(
  transaction: ITenantTransaction,
  input: IFindIdentityProviderByClientArgs,
): Promise<IIdentityProvider | undefined> {
  const [provider] = await transaction.database
    .select()
    .from(identityIdentityProvider)
    .where(
      and(
        eq(identityIdentityProvider.tenantId, transaction.tenantId),
        eq(identityIdentityProvider.issuer, input.issuer),
        eq(identityIdentityProvider.clientId, input.clientId),
      ),
    )
    .limit(1);
  return provider;
}
