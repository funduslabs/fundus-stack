import { platformPermissions } from "../../../shared/authorization/index.ts";
import { checkBulkPermissions, type SubjectReference } from "../../../shared/clients/spicedb/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";

/**
 * Every permission of the catalogue a subject holds in the request's
 * tenant, as SpiceDB evaluates it: given directly, through roles (`member`
 * included) and through teams (`effectivePermissions`).
 */
export async function effectivePermissionIdsOf(
  context: RequestContext,
  subject: SubjectReference,
): Promise<string[]> {
  const tenant = { type: "tenant", id: requestTenantOf(context).id };
  const result = await checkBulkPermissions(context, {
    checks: platformPermissions.map((permission) => ({
      resource: tenant,
      permission: permission.id.replaceAll(".", "_"),
      subject,
    })),
    consistency: { kind: "full" },
  });
  return platformPermissions.flatMap((permission, index) =>
    result.allowed[index] === true ? [permission.id] : [],
  );
}
