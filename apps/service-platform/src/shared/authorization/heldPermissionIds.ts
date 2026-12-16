import { checkBulkPermissions, spiceDbPermissionNameOf } from "@fundusstack/authz";
import type { RequestContext } from "../interfaces/RequestContext.ts";
import { authorizationConsistency } from "./authorizationConsistency.ts";
import type { PermissionIdsInput } from "./interfaces/PermissionIdsInput.ts";
import { subjectOf } from "./subjectOf.ts";
import { unwrapSpiceDb } from "./unwrapSpiceDb.ts";

/**
 * Which of several permissions of the catalogue, by id, the request's
 * principal holds in the request's tenant, in one SpiceDB bulk check
 * (`notes.edit` is `tenant#notes_edit`, true only while the product is
 * enabled). A principal without a subject in the tenant holds none.
 */
export async function heldPermissionIds(
  context: RequestContext,
  input: PermissionIdsInput,
): Promise<Set<string>> {
  const subject = subjectOf(context);
  const tenant = context.tenant;
  const ids = [...new Set(input.permissionIds)];
  if (subject === undefined || tenant === undefined || ids.length === 0) return new Set();
  const result = unwrapSpiceDb(
    await checkBulkPermissions(context, {
      checks: ids.map((id) => ({
        resource: { type: "tenant", id: tenant.id },
        permission: spiceDbPermissionNameOf(id),
        subject,
      })),
      consistency: authorizationConsistency,
    }),
  );
  return new Set(ids.filter((_id, index) => result.allowed[index] === true));
}
