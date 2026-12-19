import type { IResult } from "@fundusstack/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { answerAuthorizedResources } from "./answerAuthorizedResources.ts";
import { authenticateCaller } from "./authenticateCaller.ts";

/**
 * `GET /api/platform/v1/authz/resources`: the resources the caller itself may
 * use (`answerAuthorizedResources`).
 */
export async function getAuthorizedResources(input: IFakeRequest): Promise<IResult<void, IFakeError>> {
  const caller = await authenticateCaller(input);
  if (!caller.isOk) return caller;
  return answerAuthorizedResources({ ...input, caller: caller.value, type: "resources" });
}
