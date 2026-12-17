import type { PlatformFetch } from "@fundusstack/module-sdk";
import { segment } from "../../../services/segment.ts";
import { sendJsonApi } from "../../../services/sendJsonApi.ts";
import type { ITeamMembersChange } from "../interfaces/ITeamMembersChange.ts";

/**
 * Adds users and service accounts to a team (`POST /teams/{id}/relationships/members`).
 *
 * @param fetch The platform API with the session of the page.
 * @param input The team and the members.
 */
export async function addTeamMembers(fetch: PlatformFetch, input: ITeamMembersChange): Promise<void> {
  await sendJsonApi(fetch, {
    method: "POST",
    path: `/teams/${segment(input.teamId)}/relationships/members`,
    body: { data: input.members.map(({ type, id }) => ({ type, id })) },
  });
}
