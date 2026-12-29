import { and, eq, ilike, inArray, or, type SQL } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { directoryServiceAccount } from "../../../tables/directoryServiceAccount.ts";
import { directoryUser } from "../../../tables/directoryUser.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";
import { directoryTeamMember } from "../tables/directoryTeamMember.ts";

/**
 * The condition of `filter[nameOrMember]`: teams whose name matches, or
 * with a direct member whose name or email does. Who may see a team
 * (`platform.view_directory`) may see every user and service account too.
 *
 * @param transaction - The transaction whose tenant is read.
 * @param pattern - The `ilike` pattern, already escaped.
 * @returns The condition on `directory_team`.
 */
export function teamNameOrMemberCondition(transaction: ITenantTransaction, pattern: string): SQL | undefined {
  return or(
    ilike(directoryTeam.name, pattern),
    inArray(directoryTeam.id, teamsWithUser(transaction, pattern)),
    inArray(directoryTeam.id, teamsWithServiceAccount(transaction, pattern)),
  );
}

/** The ids of the teams with a user whose name or email matches, as a subquery. */
function teamsWithUser({ database, tenantId }: ITenantTransaction, pattern: string) {
  return database
    .select({ teamId: directoryTeamMember.teamId })
    .from(directoryTeamMember)
    .innerJoin(
      directoryUser,
      and(
        eq(directoryUser.tenantId, directoryTeamMember.tenantId),
        eq(directoryUser.id, directoryTeamMember.memberId),
      ),
    )
    .where(
      and(
        eq(directoryTeamMember.tenantId, tenantId),
        eq(directoryTeamMember.memberType, "user"),
        or(ilike(directoryUser.displayName, pattern), ilike(directoryUser.email, pattern)),
      ),
    );
}

/** The ids of the teams with a service account whose name matches, as a subquery. */
function teamsWithServiceAccount({ database, tenantId }: ITenantTransaction, pattern: string) {
  return database
    .select({ teamId: directoryTeamMember.teamId })
    .from(directoryTeamMember)
    .innerJoin(
      directoryServiceAccount,
      and(
        eq(directoryServiceAccount.tenantId, directoryTeamMember.tenantId),
        eq(directoryServiceAccount.id, directoryTeamMember.memberId),
      ),
    )
    .where(
      and(
        eq(directoryTeamMember.tenantId, tenantId),
        eq(directoryTeamMember.memberType, "service_account"),
        ilike(directoryServiceAccount.name, pattern),
      ),
    );
}
