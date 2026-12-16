import type { IResult } from "@fundusstack/core";
import type { FakeError } from "../interfaces/FakeError.ts";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { answerAuthorizedResources } from "../services/answerAuthorizedResources.ts";
import { authenticateCaller } from "../services/authenticateCaller.ts";

/**
 * `GET /api/platform/v1/authz/resources`: the resources the caller itself may
 * use (`answerAuthorizedResources`).
 */
export async function getAuthorizedResources(input: FakeRequest): Promise<IResult<void, FakeError>> {
  const caller = await authenticateCaller(input);
  if (!caller.isOk) return caller;
  return answerAuthorizedResources({ ...input, caller: caller.value, type: "resources" });
}
