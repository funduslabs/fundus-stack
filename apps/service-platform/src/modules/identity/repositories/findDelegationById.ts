import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IDelegation } from "../interfaces/IDelegation.ts";
import type { IDelegationId } from "../interfaces/IDelegationId.ts";
import { identityDelegation } from "../tables/identityDelegation.ts";

/**
 * Reads one delegation of a user by id, expired or not.
 *
 * @param transaction - The transaction of the tenant to look in.
 * @param input - The user and the id of the delegation.
 * @returns The delegation, or `undefined` when the user has none with this id.
 */
export async function findDelegationById(
  transaction: ITenantTransaction,
  input: IDelegationId,
): Promise<IDelegation | undefined> {
  const [delegation] = await transaction.database
    .select()
    .from(identityDelegation)
    .where(
      and(
        eq(identityDelegation.tenantId, transaction.tenantId),
        eq(identityDelegation.userId, input.userId),
        eq(identityDelegation.id, input.delegationId),
      ),
    )
    .limit(1);
  return delegation;
}
