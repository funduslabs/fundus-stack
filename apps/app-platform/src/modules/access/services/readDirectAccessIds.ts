import type { PlatformFetch } from "@fundusstack/module-sdk";
import { sendJsonApi } from "../../../services/sendJsonApi.ts";
import type { IAccessRelationship } from "../interfaces/IAccessRelationship.ts";
import { accessPathOf } from "./accessPathOf.ts";

/**
 * The roles or permissions a subject holds directly, read from its own
 * relationship (`GET …/relationships/<kind>`, not paginated).
 *
 * @param fetch The platform API with the session of the page.
 * @param relationship The subject and the kind.
 * @returns Their ids.
 */
export async function readDirectAccessIds(
  fetch: PlatformFetch,
  relationship: IAccessRelationship,
): Promise<ReadonlySet<string>> {
  const answer = await sendJsonApi<{ data: readonly { id: string }[] }>(fetch, {
    method: "GET",
    path: accessPathOf(relationship),
  });
  return new Set((answer.document?.data ?? []).map((entry) => entry.id));
}
