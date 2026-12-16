import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { answerEvaluations } from "../services/answerEvaluations.ts";
import { assertCallerPermission } from "../services/assertCallerPermission.ts";
import { authenticateCaller } from "../services/authenticateCaller.ts";

/**
 * `POST /api/platform/v1/authz/subject-evaluations`: checks about any subject
 * (`answerEvaluations`), with `platform.check_access` (`403`).
 */
export async function postSubjectEvaluations(input: FakeRequest): Promise<void> {
  const caller = await authenticateCaller(input);
  await assertCallerPermission({ state: input.state, caller, permission: "platform_check_access" });
  await answerEvaluations({ ...input, caller, type: "subject-evaluations" });
}
