import type { PlatformFetch } from "@fundusstack/module-sdk";
import { segment } from "../../../services/segment.ts";
import { sendJsonApi } from "../../../services/sendJsonApi.ts";
import type { IUpdateTeamArgs } from "../interfaces/IUpdateTeamArgs.ts";
import { ifMatchOf } from "../../../services/ifMatchOf.ts";

/**
 * Renames a team and changes its description (`PATCH /teams/{id}` with `If-Match`).
 *
 * @param fetch The platform API with the session of the page.
 * @param input The team as read and its new name and description.
 */
export async function updateTeam(fetch: PlatformFetch, input: IUpdateTeamArgs): Promise<void> {
  await sendJsonApi(fetch, {
    method: "PATCH",
    path: `/teams/${segment(input.id)}`,
    ...ifMatchOf(input),
    body: {
      data: { type: "teams", id: input.id, attributes: { name: input.name, description: input.description } },
    },
  });
}
