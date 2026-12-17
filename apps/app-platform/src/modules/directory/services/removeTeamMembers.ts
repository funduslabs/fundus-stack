import type { PlatformFetch } from "@fundusstack/module-sdk";
import { segment } from "../../../services/segment.ts";
import { sendJsonApi } from "../../../services/sendJsonApi.ts";
import type { ITeamMembersChange } from "../interfaces/ITeamMembersChange.ts";

/**
 * Removes users and service accounts from a team (`DELETE /teams/{id}/relationships/members`).
 *
 * @param fetch The platform API with the session of the page.
 * @param input The team and the members.
 */
export async function removeTeamMembers(fetch: PlatformFetch, input: ITeamMembersChange): Promise<void> {
  await sendJsonApi(fetch, {
    method: "DELETE",
    path: `/teams/${segment(input.teamId)}/relationships/members`,
    body: { data: input.members.map(({ type, id }) => ({ type, id })) },
  });
}
