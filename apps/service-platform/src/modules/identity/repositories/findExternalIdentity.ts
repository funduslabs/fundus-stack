import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IExternalIdentity } from "../interfaces/IExternalIdentity.ts";
import type { IExternalIdentityKey } from "../interfaces/IExternalIdentityKey.ts";
import { identityExternalIdentity } from "../tables/identityExternalIdentity.ts";

/**
 * Finds the link of an account at an identity provider to a user of the
 * transaction's tenant, and locks it until the transaction ends.
 *
 * @param transaction - The transaction of the tenant.
 * @param input - The provider and the `sub`.
 * @returns The link, or `undefined` when the account is linked to no user.
 */
export async function findExternalIdentity(
  transaction: ITenantTransaction,
  input: IExternalIdentityKey,
): Promise<IExternalIdentity | undefined> {
  const [link] = await transaction.database
    .select()
    .from(identityExternalIdentity)
    .where(
      and(
        eq(identityExternalIdentity.tenantId, transaction.tenantId),
        eq(identityExternalIdentity.identityProviderId, input.identityProviderId),
        eq(identityExternalIdentity.subject, input.subject),
      ),
    )
    .limit(1)
    .for("update");
  return link;
}
