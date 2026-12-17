import type { PlatformFetch } from "@fundusstack/module-sdk";
import { segment } from "../../../services/segment.ts";
import { sendJsonApi } from "../../../services/sendJsonApi.ts";
import type { ITeamVersion } from "../interfaces/ITeamVersion.ts";
import { ifMatchOf } from "../../../services/ifMatchOf.ts";

/**
 * Deletes a team (`DELETE /teams/{id}` with `If-Match`); the API refuses
 * one that still has subteams.
 *
 * @param fetch The platform API with the session of the page.
 * @param input The team as read.
 */
export async function deleteTeam(fetch: PlatformFetch, input: ITeamVersion): Promise<void> {
  await sendJsonApi(fetch, { method: "DELETE", path: `/teams/${segment(input.id)}`, ...ifMatchOf(input) });
}
