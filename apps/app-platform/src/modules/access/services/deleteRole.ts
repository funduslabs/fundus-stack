import type { PlatformFetch } from "@fundusstack/module-sdk";
import { ifMatchOf } from "../../../services/ifMatchOf.ts";
import { segment } from "../../../services/segment.ts";
import { sendJsonApi } from "../../../services/sendJsonApi.ts";
import type { IRoleVersion } from "../interfaces/IRoleVersion.ts";

/**
 * Deletes a custom role (`DELETE /roles/{id}` with `If-Match`).
 *
 * @param fetch The platform API with the session of the page.
 * @param input The role as read.
 */
export async function deleteRole(fetch: PlatformFetch, input: IRoleVersion): Promise<void> {
  await sendJsonApi(fetch, { method: "DELETE", path: `/roles/${segment(input.id)}`, ...ifMatchOf(input) });
}
