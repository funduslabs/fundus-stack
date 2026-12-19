import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IDelegation } from "../interfaces/IDelegation.ts";
import type { IFindDelegationArgs } from "../interfaces/IFindDelegationArgs.ts";
import { identityDelegation } from "../tables/identityDelegation.ts";

/**
 * Reads the delegation of a user to a service, expired or not.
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
