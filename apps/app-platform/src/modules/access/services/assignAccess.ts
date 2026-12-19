import type { PlatformFetch } from "@fundusstack/module-sdk";
import { sendJsonApi } from "../../../services/sendJsonApi.ts";
import type { IAccessInput } from "../interfaces/IAccessInput.ts";
import { accessPathOf } from "./accessPathOf.ts";

/**
 * Gives roles or permissions (`POST …/relationships/<kind>`); the API
 * refuses what the caller does not hold (no escalation).
 *
 * @param fetch The platform API with the session of the page.
 * @param input The subject, the kind, the ids and, for a team, the reach.
 */
export async function assignAccess(fetch: PlatformFetch, input: IAccessInput): Promise<void> {
  const meta =
    input.subject.type === "teams"
      ? { meta: { shouldIncludeSubteams: input.isIncludingSubteams === true } }
      : {};
  await sendJsonApi(fetch, {
    method: "POST",
    path: accessPathOf(input),
    body: { data: input.ids.map((id) => ({ type: input.kind, id, ...meta })) },
  });
}
