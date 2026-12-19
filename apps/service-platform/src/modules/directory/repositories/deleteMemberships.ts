import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IDeleteMembershipsArgs } from "../interfaces/IDeleteMembershipsArgs.ts";
import type { ITeamMember } from "../interfaces/ITeamMember.ts";
import { directoryTeamMember } from "../tables/directoryTeamMember.ts";

/**
 * Removes a user or service account from every team and returns the
 * memberships it had.
 *
 * @param transaction - The transaction of the member's tenant.
 * @param input - Whether the member is a user or a service account, and its id.
 * @returns The deleted membership rows; empty when it was in no team.
 */
export async function deleteMemberships(
  transaction: ITenantTransaction,
  input: IDeleteMembershipsArgs,
): Promise<ITeamMember[]> {
  return transaction.database
    .delete(directoryTeamMember)
    .where(
      and(
        eq(directoryTeamMember.tenantId, transaction.tenantId),
        eq(directoryTeamMember.memberType, input.memberType),
        eq(directoryTeamMember.memberId, input.memberId),
      ),
    )
    .returning();
}
