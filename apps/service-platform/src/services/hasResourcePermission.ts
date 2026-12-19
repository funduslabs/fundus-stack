import { checkPermission } from "@fundusstack/authz";
import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import { authorizationConsistency } from "../constants/authorizationConsistency.ts";
import type { IHasResourcePermissionArgs } from "../interfaces/IHasResourcePermissionArgs.ts";
import { subjectOf } from "./subjectOf.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";
import { useSpiceDb } from "../clients/useSpiceDb.ts";

/**
 * Whether the request's principal has a permission on one resource,
 * evaluated by SpiceDB. A principal without a subject in the tenant has none.
 * A failed check is `500` `internal`.
 */
export async function hasResourcePermission(
  context: IRequestContext,
  input: IHasResourcePermissionArgs,
): Promise<IResult<boolean, IRequestError>> {
  const subject = subjectOf(context);
  if (subject === undefined) return ok(false);
  const result = await checkPermission(useSpiceDb(), {
    resource: input.resource,
    permission: input.permission,
    subject,
    consistency: authorizationConsistency,
  });
  return result.isOk ? ok(result.value.isAllowed) : err(spiceDbFailure(result.error));
}
