import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { INewExternalIdentity } from "../interfaces/INewExternalIdentity.ts";
import { identityExternalIdentity } from "../tables/identityExternalIdentity.ts";

/**
 * Links a user of the transaction's tenant to an account at an identity
 * provider. Nothing is stored when the account or the user already has a
 * link to that provider.
 *
 * @param transaction - The transaction of the tenant.
 * @param input - The provider, the `sub` and the user.
 * @returns `true` when the link was stored.
 */
export async function insertExternalIdentity(
  transaction: ITenantTransaction,
  input: INewExternalIdentity,
): Promise<boolean> {
  const rows = await transaction.database
    .insert(identityExternalIdentity)
    .values({ ...input, tenantId: transaction.tenantId })
    .onConflictDoNothing()
    .returning({ subject: identityExternalIdentity.subject });
  return rows.length > 0;
}
