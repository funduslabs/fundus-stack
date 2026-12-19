import { and, count, eq, ne } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { ISsoGuardArgs } from "../interfaces/ISsoGuardArgs.ts";
import { identityIdentityProvider } from "../tables/identityIdentityProvider.ts";

/**
 * Counts the active identity providers of the transaction's tenant.
 *
 * @param transaction - The transaction of the tenant.
 * @param input - The provider that no longer counts, if any.
 * @returns The number of active providers besides it.
 */
export async function countActiveIdentityProviders(
  transaction: ITenantTransaction,
  input: Pick<ISsoGuardArgs, "exceptIdentityProviderId">,
): Promise<number> {
  const [row] = await transaction.database
    .select({ total: count() })
    .from(identityIdentityProvider)
    .where(
      and(
        eq(identityIdentityProvider.tenantId, transaction.tenantId),
        eq(identityIdentityProvider.status, "active"),
        input.exceptIdentityProviderId === undefined
          ? undefined
          : ne(identityIdentityProvider.id, input.exceptIdentityProviderId),
      ),
    );
  return row?.total ?? 0;
}
