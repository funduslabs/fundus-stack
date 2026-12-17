import { checkPermission } from "@fundusstack/authz";
import type { RequestContext } from "../interfaces/RequestContext.ts";
import { authorizationConsistency } from "../constants/authorizationConsistency.ts";
import type { ResourcePermissionInput } from "../interfaces/ResourcePermissionInput.ts";
import { subjectOf } from "./subjectOf.ts";
import { unwrapSpiceDb } from "./unwrapSpiceDb.ts";

/**
 * Whether the request's principal has a permission on one resource,
 * evaluated by SpiceDB. A principal without a subject in the tenant has none.
 */
export async function hasResourcePermission(
  context: RequestContext,
  input: ResourcePermissionInput,
): Promise<boolean> {
  const subject = subjectOf(context);
  if (subject === undefined) return false;
  const result = unwrapSpiceDb(
    await checkPermission(context, {
      resource: input.resource,
      permission: input.permission,
      subject,
      consistency: authorizationConsistency,
    }),
  );
  return result.allowed;
}
