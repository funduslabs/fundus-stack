import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { answerAuthorizedResources } from "./answerAuthorizedResources.ts";
import { checkCallerPermission } from "./checkCallerPermission.ts";
import { authenticateCaller } from "./authenticateCaller.ts";

/**
 * `GET /api/platform/v1/authz/subject-resources`: the resources any subject
 * may use (`answerAuthorizedResources`), with `platform.check_access`
 * (`403`).
 *
 * @param input - The caller's request naming the subject, the response to write and the fake platform's state.
 * @returns Nothing once the answer is written, or the error to answer (`401`, `403`, `400`).
 */
export async function getSubjectResources(input: IFakeRequest): Promise<IResult<void, IFakeError>> {
  const caller = await authenticateCaller(input);
  if (!caller.isOk) return caller;
  const permitted = await checkCallerPermission({
    state: input.state,
    caller: caller.value,
    permission: "platform_check_access",
  });
  if (!permitted.isOk) return permitted;
  return answerAuthorizedResources({ ...input, caller: caller.value, type: "subject-resources" });
}
