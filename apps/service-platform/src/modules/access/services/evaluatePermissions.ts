import { checkBulkPermissions, spiceDbPermissionNameOf } from "@fundusstack/authz";
import type { SubjectReference } from "@fundusstack/authz";
import { subjectOf } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { EvaluateInput } from "../interfaces/EvaluateInput.ts";
import { toObjectReference } from "../mappers/toObjectReference.ts";
import { toSubjectReference } from "../mappers/toSubjectReference.ts";
import { askSpiceDb } from "./askSpiceDb.ts";
import { assertMayAskAbout } from "./assertMayAskAbout.ts";
import { consistencyOf } from "./consistencyOf.ts";
import { subjectsInTenant } from "./subjectsInTenant.ts";

/**
 * Evaluates 1 to 500 permission checks in SpiceDB, one answer per item in
 * order; nothing is stored. The subject defaults to the caller; another
 * subject needs `platform.view_access` (`403`), and a subject of another
 * tenant is never allowed. A permission is named as the schema names it
 * or by its id (`<slug>.<name>`). Unknown types or permissions are `400`.
 */
export async function evaluatePermissions(context: RequestContext, input: EvaluateInput): Promise<boolean[]> {
  const caller = subjectOf(context);
  const subjects = input.request.checks.map((item): SubjectReference =>
    item.subject === undefined ? (caller ?? { type: "user", id: "" }) : toSubjectReference(item.subject),
  );
  await assertMayAskAbout(context, subjects);
  const consistency = consistencyOf(input.consistency);
  return askSpiceDb(async () => {
    const inTenant = await subjectsInTenant(context, { subjects, consistency });
    const checks = input.request.checks.flatMap((item, index) => {
      const subject = subjects[index];
      return inTenant[index] === true && subject !== undefined
        ? [
            {
              resource: toObjectReference(item.resource),
              permission: spiceDbPermissionNameOf(item.permission),
              subject,
            },
          ]
        : [];
    });
    const result = await checkBulkPermissions(context, { checks, consistency });
    let answered = 0;
    return inTenant.map((member) => (member ? result.allowed[answered++] === true : false));
  });
}
