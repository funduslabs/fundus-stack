import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { MemberReferenceInput } from "../interfaces/MemberReferenceInput.ts";
import type { TeamMember } from "../interfaces/TeamMember.ts";
import { directoryTeamMember } from "../tables/directoryTeamMember.ts";

/**
 * Removes a user or service account from every team and returns the
 * memberships it had.
 */
export async function deleteMemberships(
  transaction: TenantTransaction,
  input: MemberReferenceInput,
): Promise<TeamMember[]> {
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
