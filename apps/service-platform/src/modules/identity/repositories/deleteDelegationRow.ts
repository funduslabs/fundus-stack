import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IDelegation } from "../interfaces/IDelegation.ts";
import type { IDelegationId } from "../interfaces/IDelegationId.ts";
import { identityDelegation } from "../tables/identityDelegation.ts";

/**
 * Deletes one delegation of a user.
 *
 * @returns The deleted delegation, or `undefined` when the user has none with this id.
 */
export async function deleteDelegationRow(
  transaction: ITenantTransaction,
  input: IDelegationId,
): Promise<IDelegation | undefined> {
  const [delegation] = await transaction.database
    .delete(identityDelegation)
    .where(
      and(
        eq(identityDelegation.tenantId, transaction.tenantId),
        eq(identityDelegation.userId, input.userId),
        eq(identityDelegation.id, input.delegationId),
      ),
    )
    .returning();
  return delegation;
}
