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
import { typesOfEnabledProducts } from "./typesOfEnabledProducts.ts";
import { unwrapSpiceDb } from "../../../shared/authorization/unwrapSpiceDb.ts";

/**
 * Evaluates 1 to 500 permission checks in SpiceDB, one answer per item in
 * order; nothing is stored. The subject defaults to the caller; another
 * subject needs `platform.view_access` (`403`), and a subject of another
 * tenant is never allowed, nor is a permission on a resource of a product
 * that is not enabled for the tenant (`typesOfEnabledProducts`). A
 * permission is named as the schema names it or by its id
 * (`<slug>.<name>`). Unknown types or permissions are `400`.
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
    const resources = input.request.checks.map((item) => toObjectReference(item.resource));
    const checks = input.request.checks.flatMap((item, index) => {
      const subject = subjects[index];
      const resource = resources[index];
      return inTenant[index] === true && subject !== undefined && resource !== undefined
        ? [
            {
              resource,
              permission: spiceDbPermissionNameOf(item.permission),
              subject,
            },
          ]
        : [];
    });
    const result = unwrapSpiceDb(await checkBulkPermissions(context, { checks, consistency }));
    // SpiceDB is asked about every check first, so an unknown type or permission is `400` either way.
    const enabled = await typesOfEnabledProducts(
      context,
      resources.map((resource) => resource.type),
    );
    let answered = 0;
    return inTenant.map((member, index) => {
      const allowed = member && result.allowed[answered++] === true;
      return allowed && enabled[index] === true;
    });
  });
}
