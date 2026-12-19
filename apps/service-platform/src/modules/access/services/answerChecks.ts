import { checkBulkPermissions } from "@fundusstack/authz";
import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IAnswerChecksArgs } from "../interfaces/IAnswerChecksArgs.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { toInternalObject } from "./toInternalObject.ts";
import { toObjectReference } from "./toObjectReference.ts";
import { assertNoSchemaInternal } from "./assertNoSchemaInternal.ts";
import { bulkChecksOf } from "./bulkChecksOf.ts";
import { consistencyOf } from "./consistencyOf.ts";
import { spiceDbQuestionError } from "./spiceDbQuestionError.ts";
import { subjectsInTenant } from "./subjectsInTenant.ts";
import { typesOfEnabledProducts } from "./typesOfEnabledProducts.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";

/**
 * Answers permission checks in SpiceDB, one per check in order; nothing is
 * stored. A subject of another tenant is never allowed, nor is a permission
 * on a resource of a product that is not enabled for the tenant
 * (`typesOfEnabledProducts`). A permission is named as the schema names it
 * or by its id (`<slug>.<name>`); a permission of a customer service on
 * `tenant` (`x-invoices.approve`) is asked on its `customer_permission`
 * object, and a resource of a customer service (`x-invoices/invoice:42`)
 * on its `customer_resource` object (`toInternalObject`). Unknown types or
 * permissions are `400`,
 * and so are the relations internal to the schema (`assertNoSchemaInternal`).
 *
 * @param context - The request.
 * @param input - The checks and the `Fundus-Consistency` of the request.
 * @returns Whether each check is allowed, in order, or why it could not be answered.
 */
export async function answerChecks(
  context: IRequestContext,
  input: IAnswerChecksArgs,
): Promise<IResult<boolean[], IRequestError>> {
  const internal = assertNoSchemaInternal(
    input.checks.map((item) => ({
      type: toObjectReference(item.resource).type,
      permission: item.permission,
    })),
  );
  if (!internal.isOk) return internal;
  const consistency = consistencyOf(input.consistency);
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  const subjects = input.checks.map((item) =>
    item.subject === undefined ? undefined : toInternalObject({ tenantId, object: item.subject }),
  );
  const found = await subjectsInTenant(context, {
    subjects: subjects.flatMap((subject) => subject ?? []),
    consistency,
  });
  if (!found.isOk) return found;
  let asked = 0;
  const inTenant = subjects.map((subject) => subject !== undefined && found.value[asked++] === true);
  const resources = input.checks.map((item) =>
    toInternalObject({ tenantId, object: toObjectReference(item.resource) }),
  );
  const permissions = input.checks.map((item) => item.permission);
  const checks = bulkChecksOf({ permissions, resources, subjects, inTenant });
  const result = await checkBulkPermissions(useSpiceDb(), { checks, consistency });
  if (!result.isOk) return err(spiceDbQuestionError(result.error));
  // SpiceDB is asked about every check first, so an unknown type or permission is `400` either way.
  const enabled = await typesOfEnabledProducts(
    context,
    resources.map((resource) => resource.type),
  );
  if (!enabled.isOk) return enabled;
  let answered = 0;
  return ok(
    inTenant.map(
      (isMember, index) =>
        isMember && result.value.allowed[answered++] === true && enabled.value[index] === true,
    ),
  );
}
