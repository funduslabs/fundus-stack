import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { answerAuthorizedResources } from "./answerAuthorizedResources.ts";
import { authenticateCaller } from "./authenticateCaller.ts";

/**
 * `GET /api/platform/v1/authz/resources`: the resources the caller itself may
 * use (`answerAuthorizedResources`).
 *
 * @param input - The caller's request with its query, the response to write and the fake platform's state.
 * @returns Nothing once the answer is written, or the error to answer, e.g. `401` for an unknown caller.
 */
export async function getAuthorizedResources(input: IFakeRequest): Promise<IResult<void, IFakeError>> {
  const caller = await authenticateCaller(input);
  if (!caller.isOk) return caller;
  return answerAuthorizedResources({ ...input, caller: caller.value, type: "resources" });
}
