import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { subjectOf } from "../../../services/subjectOf.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IEvaluateSubjectPermissionsArgs } from "../interfaces/IEvaluateSubjectPermissionsArgs.ts";
import { toSubjectReference } from "./toSubjectReference.ts";
import { answerChecks } from "./answerChecks.ts";

/**
 * Evaluates 1 to 500 permission checks about any subject of the tenant
 * (`answerChecks`); a check without a subject asks about the caller. It
 * needs `platform.check_access` (`403` `permission_missing`): nothing is
 * hidden, so it is not a `404`.
 *
 * @param context - The request.
 * @param input - The checks and the `Fundus-Consistency` of the request.
 * @returns Whether each check is allowed, in order, or why it could not be answered.
 */
export async function evaluateSubjectPermissions(
  context: IRequestContext,
  input: IEvaluateSubjectPermissionsArgs,
): Promise<IResult<boolean[], IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.check_access" });
  if (!permitted.isOk) return permitted;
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
