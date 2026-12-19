import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IIdentityProvider } from "../interfaces/IIdentityProvider.ts";
import type { INewIdentityProvider } from "../interfaces/INewIdentityProvider.ts";
import { identityIdentityProvider } from "../../../tables/identityIdentityProvider.ts";

/**
 * Stores an identity provider of the transaction's tenant; `undefined` when
 * the tenant has one with the same issuer and client id.
 *
 * @param transaction - The transaction of the provider's tenant.
 * @param input - The columns of the new provider, its encrypted client secret included.
 * @returns The stored provider, or `undefined` when its client is taken.
 */
export async function insertIdentityProvider(
  transaction: ITenantTransaction,
  input: INewIdentityProvider,
): Promise<IIdentityProvider | undefined> {
  const [provider] = await transaction.database
    .insert(identityIdentityProvider)
    .values({ tenantId: transaction.tenantId, ...input })
    .onConflictDoNothing()
    .returning();
  return provider;
}
