import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IGrant } from "../interfaces/IGrant.ts";
import type { ILockGrantArgs } from "../interfaces/ILockGrantArgs.ts";
import { oauthGrant } from "../tables/oauthGrant.ts";

/**
 * Reads a grant of the transaction's tenant and locks it until the end of
 * the transaction.
 *
 * @param transaction - The transaction of the tenant that holds the lock.
 * @param input - The id of the grant.
 * @returns The grant, revoked ones included, or `undefined` when the tenant has none with this id.
 */
export async function lockGrant(
  transaction: ITenantTransaction,
  input: ILockGrantArgs,
): Promise<IGrant | undefined> {
  const [grant] = await transaction.database
    .select()
    .from(oauthGrant)
    .where(and(eq(oauthGrant.tenantId, transaction.tenantId), eq(oauthGrant.id, input.grantId)))
    .for("update")
    .limit(1);
  return grant;
}
