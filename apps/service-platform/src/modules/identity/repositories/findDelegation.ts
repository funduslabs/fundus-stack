import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IDelegation } from "../interfaces/IDelegation.ts";
import type { IFindDelegationArgs } from "../interfaces/IFindDelegationArgs.ts";
import { identityDelegation } from "../tables/identityDelegation.ts";

/**
 * Reads the delegation of a user to a service, expired or not.
 *
 * @param transaction - The transaction of the tenant to look in.
 * @param input - The user who delegated and the service delegated to.
 * @returns The delegation, or `undefined` when the user has none for the service.
 */
export async function findDelegation(
  transaction: ITenantTransaction,
  input: IFindDelegationArgs,
): Promise<IDelegation | undefined> {
  const [delegation] = await transaction.database
    .select()
    .from(identityDelegation)
    .where(
      and(
        eq(identityDelegation.tenantId, transaction.tenantId),
        eq(identityDelegation.userId, input.userId),
        eq(identityDelegation.service, input.service),
      ),
    );
  return delegation;
}
