import type { PlatformFetch } from "@fundusstack/module-sdk";
import { segment } from "../../../services/segment.ts";
import { sendJsonApi } from "../../../services/sendJsonApi.ts";
import type { ITeamRolesInput } from "../interfaces/ITeamRolesInput.ts";

/**
 * Gives roles to the direct members of a team (`POST /teams/{id}/relationships/roles`); the API refuses
 * what the caller does not hold (no escalation).
 *
 * @param fetch The platform API with the session of the page.
 * @param input The team and the roles.
 */
export async function giveTeamRoles(fetch: PlatformFetch, input: ITeamRolesInput): Promise<void> {
  await sendJsonApi(fetch, {
    method: "POST",
    path: `/teams/${segment(input.teamId)}/relationships/roles`,
    body: {
      data: input.roleIds.map((id) => ({ type: "roles", id, meta: { shouldIncludeSubteams: false } })),
    },
  });
}
