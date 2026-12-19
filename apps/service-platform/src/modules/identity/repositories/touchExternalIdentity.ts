import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IExternalIdentityKey } from "../interfaces/IExternalIdentityKey.ts";
import { identityExternalIdentity } from "../tables/identityExternalIdentity.ts";

/**
 * Records a single sign-on with a linked account.
 *
 * @param transaction - The transaction of the tenant.
 * @param input - The provider and the `sub`.
 */
export async function touchExternalIdentity(
  transaction: ITenantTransaction,
  input: IExternalIdentityKey,
): Promise<void> {
  await transaction.database
    .update(identityExternalIdentity)
    .set({ lastUsedAt: new Date() })
    .where(
      and(
        eq(identityExternalIdentity.tenantId, transaction.tenantId),
        eq(identityExternalIdentity.identityProviderId, input.identityProviderId),
        eq(identityExternalIdentity.subject, input.subject),
      ),
    );
}
