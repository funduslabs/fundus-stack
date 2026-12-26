import { formatExchange } from "@fundusstack/testing-sdk/steps";
import { sendScenarioRequest } from "../http/sendScenarioRequest.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import type { UserDeletionFixtureInput } from "../interfaces/UserDeletionFixtureInput.ts";

/**
 * Deletes a user through `DELETE /organization/users/{id}` as a principal,
 * with the user's current `ETag`.
 */
export async function deleteUserThroughApi(
  world: PlatformWorld,
  input: UserDeletionFixtureInput,
): Promise<void> {
  const { principal, tenant } = input;
  const path = `/api/platform/v1/organization/users/${world.values.get(`${input.user}.id`) ?? input.user}`;
  const read = await sendScenarioRequest(world, { method: "GET", path, principal, tenant });
  world.pendingRequest = { headers: { "if-match": String(read.response.headers["etag"]) } };
  const deleted = await sendScenarioRequest(world, { method: "DELETE", path, principal, tenant });
  if (deleted.response.status !== 204) throw new Error(`Expected 204:\n${formatExchange(deleted)}`);
}
