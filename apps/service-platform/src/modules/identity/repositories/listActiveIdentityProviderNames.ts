import { and, asc, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IIdentityProviderName } from "../interfaces/IIdentityProviderName.ts";
import { identityIdentityProvider } from "../../../tables/identityIdentityProvider.ts";

/** Most providers the sign-in screen offers. */
const MAX_PROVIDERS = 100;

/**
 * Reads the id and name of the active identity providers of the
 * transaction's tenant, in the order they were added.
 *
 * @param transaction - The transaction of the tenant.
 * @returns The providers, at most 100.
 */
export async function listActiveIdentityProviderNames(
  transaction: ITenantTransaction,
): Promise<IIdentityProviderName[]> {
  return transaction.database
    .select({ id: identityIdentityProvider.id, name: identityIdentityProvider.name })
    .from(identityIdentityProvider)
    .where(
      and(
        eq(identityIdentityProvider.tenantId, transaction.tenantId),
        eq(identityIdentityProvider.status, "active"),
      ),
    )
    .orderBy(asc(identityIdentityProvider.createdAt), asc(identityIdentityProvider.id))
    .limit(MAX_PROVIDERS);
}
