import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { answerAuthorizedResources } from "../services/answerAuthorizedResources.ts";
import { authenticateCaller } from "../services/authenticateCaller.ts";

/**
 * `GET /api/platform/v1/authz/resources`: the resources the caller itself may
 * use (`answerAuthorizedResources`).
 */
export async function getAuthorizedResources(input: FakeRequest): Promise<void> {
  const caller = await authenticateCaller(input);
  await answerAuthorizedResources({ ...input, caller, type: "resources" });
}
