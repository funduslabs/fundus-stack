import type { IResult } from "@fundusstack/core";
import type { FakeError } from "../interfaces/FakeError.ts";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { answerEvaluations } from "../services/answerEvaluations.ts";
import { checkCallerPermission } from "../services/checkCallerPermission.ts";
import { authenticateCaller } from "../services/authenticateCaller.ts";

/**
 * `POST /api/platform/v1/authz/subject-evaluations`: checks about any subject
 * (`answerEvaluations`), with `platform.check_access` (`403`).
 */
export async function postSubjectEvaluations(input: FakeRequest): Promise<IResult<void, FakeError>> {
  const caller = await authenticateCaller(input);
  if (!caller.isOk) return caller;
  const permitted = await checkCallerPermission({
    state: input.state,
    caller: caller.value,
    permission: "platform_check_access",
  });
  if (!permitted.isOk) return permitted;
  return answerEvaluations({ ...input, caller: caller.value, type: "subject-evaluations" });
}
