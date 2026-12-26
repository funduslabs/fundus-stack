import { checkPermission } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import type { IHasResourcePermissionArgs } from "../interfaces/IHasResourcePermissionArgs.ts";
import { countAuthzCheck } from "./countAuthzCheck.ts";
import { resourceConsistencyOf } from "./resourceConsistencyOf.ts";
import { subjectOf } from "./subjectOf.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";
import { useSpiceDb } from "../clients/useSpiceDb.ts";

/**
 * Whether the request's principal has a permission on one resource,
 * evaluated by SpiceDB at least as fresh as the resource's stored ZedToken
 * (`resourceConsistencyOf`). A principal without a subject in the tenant has none.
 * A failed check is `500` `internal`.
 *
 * @param context - The request context with the principal and the tenant.
 * @param input - The resource and the SpiceDB permission on it.
 * @returns Whether the principal has the permission, or `internal`.
 */
export async function hasResourcePermission(
  context: IRequestContext,
  input: IHasResourcePermissionArgs,
): Promise<IResult<boolean, IRequestError>> {
  const subject = subjectOf(context);
  if (subject === undefined) return ok(false);
  const consistency = await resourceConsistencyOf(context, input.resource);
  countAuthzCheck(input.resource.type === "tenant" ? "tenant" : "resource", consistency);
  const result = await checkPermission(useSpiceDb(), {
    resource: input.resource,
    permission: input.permission,
    subject,
    consistency,
  });
  return result.isOk ? ok(result.value.isAllowed) : err(spiceDbFailure(result.error));
}
