import { checkBulkPermissions, spiceDbPermissionNameOf } from "@fundusstack/authz";
import type { SubjectReference } from "@fundusstack/authz";
import { catalogPermissions } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import { unwrapSpiceDb } from "../../../shared/authorization/unwrapSpiceDb.ts";

/**
 * Every permission of the catalogue (products' included) a subject holds in the request's
 * tenant, as SpiceDB evaluates it: given directly, through roles (`member`
 * included) and through teams (`effectivePermissions`).
 */
export async function effectivePermissionIdsOf(
  context: RequestContext,
  subject: SubjectReference,
): Promise<string[]> {
  const tenant = { type: "tenant", id: requestTenantOf(context).id };
  const catalogue = catalogPermissions(context);
  const result = unwrapSpiceDb(
    await checkBulkPermissions(context, {
      checks: catalogue.map((permission) => ({
        resource: tenant,
        permission: spiceDbPermissionNameOf(permission.id),
        subject,
      })),
      consistency: { kind: "full" },
    }),
  );
  return catalogue.flatMap((permission, index) => (result.allowed[index] === true ? [permission.id] : []));
}
