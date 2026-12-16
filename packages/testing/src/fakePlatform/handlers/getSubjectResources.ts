import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { answerAuthorizedResources } from "../services/answerAuthorizedResources.ts";
import { assertCallerPermission } from "../services/assertCallerPermission.ts";
import { authenticateCaller } from "../services/authenticateCaller.ts";

/**
 * `GET /api/platform/v1/authz/subject-resources`: the resources any subject
 * may use (`answerAuthorizedResources`), with `platform.check_access`
 * (`403`).
 */
export async function getSubjectResources(input: FakeRequest): Promise<void> {
  const caller = await authenticateCaller(input);
  await assertCallerPermission({ state: input.state, caller, permission: "platform_check_access" });
  await answerAuthorizedResources({ ...input, caller, type: "subject-resources" });
}
