import type { PlatformFetch } from "@fundusstack/module-sdk";
import type { ITeamAdditionRefusal } from "../interfaces/ITeamAdditionRefusal.ts";
import type { ITeamAdditions } from "../interfaces/ITeamAdditions.ts";
import { addTeamMembers } from "./addTeamMembers.ts";
import { giveTeamRoles } from "./giveTeamRoles.ts";

/**
 * Adds the first members and roles to a team that was just created. The team exists by then, so a refusal
 * does not reject: the roles are given also when the members were refused.
 *
 * @param fetch The platform API with the session of the page.
 * @param teamId The new team.
 * @param additions The members and roles; nothing is sent for an empty list.
 * @returns What the team did not get, and why.
 */
export async function fillNewTeam(
  fetch: PlatformFetch,
  teamId: string,
  { members, roleIds }: ITeamAdditions,
): Promise<readonly ITeamAdditionRefusal[]> {
  const refusals: ITeamAdditionRefusal[] = [];
  // One after the other: with the roles in place first, adding members would need the right to give them.
  if (members.length > 0) {
    await addTeamMembers(fetch, { teamId, members }).catch((error: unknown) => {
      refusals.push({ kind: "members", error });
    });
  }
  if (roleIds.length > 0) {
    await giveTeamRoles(fetch, { teamId, roleIds }).catch((error: unknown) => {
      refusals.push({ kind: "roleIds", error });
    });
  }
  return refusals;
}
