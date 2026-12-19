import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IFormerUser } from "../interfaces/IFormerUser.ts";
import { identityExternalIdentity } from "../tables/identityExternalIdentity.ts";

/**
 * Deletes every link of a deleted user to accounts at identity providers.
 *
 * @param transaction - The transaction of the tenant the user belonged to.
 * @param input - The deleted user.
 */
export async function deleteExternalIdentityRows(
  transaction: ITenantTransaction,
  input: IFormerUser,
): Promise<void> {
  await transaction.database
    .delete(identityExternalIdentity)
    .where(
      and(
        eq(identityExternalIdentity.tenantId, transaction.tenantId),
        eq(identityExternalIdentity.userId, input.userId),
      ),
    );
}
