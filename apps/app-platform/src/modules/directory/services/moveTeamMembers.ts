import type { PlatformFetch } from "@fundusstack/module-sdk";
import { segment } from "../../../services/segment.ts";
import { sendJsonApi } from "../../../services/sendJsonApi.ts";
import type { IMoveTeamMembersInput } from "../interfaces/IMoveTeamMembersInput.ts";

/**
 * Moves users and service accounts to another team, all or none (`POST /teams/{id}/move-members`).
 *
 * @param fetch The platform API with the session of the page.
 * @param input The team they leave, the one they move to and the members.
 */
export async function moveTeamMembers(fetch: PlatformFetch, input: IMoveTeamMembersInput): Promise<void> {
  await sendJsonApi(fetch, {
    method: "POST",
    path: `/teams/${segment(input.teamId)}/move-members`,
    body: {
      data: {
        type: "teams",
        id: input.teamId,
        relationships: {
          target: { data: { type: "teams", id: input.targetId } },
          members: { data: input.members.map(({ type, id }) => ({ type, id })) },
        },
      },
    },
  });
}
