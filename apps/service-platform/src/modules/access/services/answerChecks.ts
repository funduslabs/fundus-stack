import { checkBulkPermissions, spiceDbPermissionNameOf } from "@fundusstack/authz";
import { customerPermissionObjectOf } from "../../../services/customerPermissionObjectOf.ts";
import { unwrapSpiceDb } from "../../../services/unwrapSpiceDb.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { SubjectChecksInput } from "../interfaces/SubjectChecksInput.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { toInternalObject } from "./toInternalObject.ts";
import { toObjectReference } from "./toObjectReference.ts";
import { askSpiceDb } from "./askSpiceDb.ts";
import { assertNoSchemaInternal } from "./assertNoSchemaInternal.ts";
import { consistencyOf } from "./consistencyOf.ts";
import { subjectsInTenant } from "./subjectsInTenant.ts";
import { typesOfEnabledProducts } from "./typesOfEnabledProducts.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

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
 */
export async function answerChecks(context: RequestContext, input: SubjectChecksInput): Promise<boolean[]> {
  assertNoSchemaInternal(
    input.checks.map((item) => ({
      type: toObjectReference(item.resource).type,
      permission: item.permission,
    })),
  );
  const consistency = consistencyOf(input.consistency);
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const subjectsOfChecks = input.checks.map((item) =>
    item.subject === undefined ? undefined : toInternalObject({ tenantId, object: item.subject }),
  );
  const subjects = subjectsOfChecks.flatMap((subject) => subject ?? []);
  return askSpiceDb(async () => {
    const found = await subjectsInTenant(context, { subjects, consistency });
    let asked = 0;
    const inTenant = subjectsOfChecks.map((subject) => subject !== undefined && found[asked++] === true);
    const resources = input.checks.map((item) =>
      toInternalObject({ tenantId, object: toObjectReference(item.resource) }),
    );
    const checks = input.checks.flatMap((item, index) => {
      const resource = resources[index];
      const subject = subjectsOfChecks[index];
      if (inTenant[index] !== true || subject === undefined || resource === undefined) return [];
      const customerPermission =
        resource.type === "tenant"
          ? customerPermissionObjectOf({ tenantId: resource.id, permission: item.permission })
          : undefined;
      return [
        customerPermission === undefined
          ? { resource, permission: spiceDbPermissionNameOf(item.permission), subject }
          : { resource: customerPermission, permission: "held", subject },
      ];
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
