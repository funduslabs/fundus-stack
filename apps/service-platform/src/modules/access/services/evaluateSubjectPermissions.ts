import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import { subjectOf } from "../../../shared/authorization/subjectOf.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { EvaluateSubjectsInput } from "../interfaces/EvaluateSubjectsInput.ts";
import { toSubjectReference } from "../mappers/toSubjectReference.ts";
import { answerChecks } from "./answerChecks.ts";

/**
 * Evaluates 1 to 500 permission checks about any subject of the tenant
 * (`answerChecks`); a check without a subject asks about the caller. It
 * needs `platform.check_access` (`403` `permission_missing`): nothing is
 * hidden, so it is not a `404`.
 */
export async function evaluateSubjectPermissions(
  context: RequestContext,
  input: EvaluateSubjectsInput,
): Promise<boolean[]> {
  await assertTenantPermission(context, { permission: "platform.check_access" });
  const caller = subjectOf(context);
  return answerChecks(context, {
    checks: input.request.checks.map((item) => ({
      resource: item.resource,
      permission: item.permission,
      subject: item.subject === undefined ? caller : toSubjectReference(item.subject),
    })),
    ...(input.consistency === undefined ? {} : { consistency: input.consistency }),
  });
}
