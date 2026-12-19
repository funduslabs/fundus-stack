import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IDeleteMembershipsArgs } from "../interfaces/IDeleteMembershipsArgs.ts";
import type { ITeamMember } from "../interfaces/ITeamMember.ts";
import { directoryTeamMember } from "../tables/directoryTeamMember.ts";

/**
 * Removes a user or service account from every team and returns the
 * memberships it had.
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
