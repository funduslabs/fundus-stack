import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IUserOfProviderArgs } from "../interfaces/IUserOfProviderArgs.ts";
import { identityExternalIdentity } from "../tables/identityExternalIdentity.ts";

/**
 * Whether a user of the transaction's tenant is linked to an account at
 * the identity provider already.
 *
 * @param transaction - The transaction of the tenant.
 * @param input - The provider and the user.
 * @returns `true` when the user has a link to the provider.
 */
export async function hasExternalIdentityOfUser(
  transaction: ITenantTransaction,
  input: IUserOfProviderArgs,
): Promise<boolean> {
  const rows = await transaction.database
    .select({ subject: identityExternalIdentity.subject })
    .from(identityExternalIdentity)
    .where(
      and(
        eq(identityExternalIdentity.tenantId, transaction.tenantId),
        eq(identityExternalIdentity.userId, input.userId),
        eq(identityExternalIdentity.identityProviderId, input.identityProviderId),
      ),
    )
    .limit(1);
  return rows.length > 0;
}
