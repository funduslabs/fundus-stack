import type { ISubjectReference } from "@fundusstack/server-sdk/spicedb";
import { type IResult, err, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { permissionNotHeldError } from "../../../errors/permissionNotHeldError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { subjectsInTenant } from "./subjectsInTenant.ts";

/**
 * Refuses with `403` `permission_not_held` unless every object belongs to
 * the request's tenant (the tenant itself, or an object whose `tenant`
 * relation names it); wildcards (`user:*`) are left alone, since every
 * permission ends with `& tenant->member`.
 *
 * @param context - The request.
 * @param objects - The objects to check.
 * @returns Nothing, or the refusal, or why SpiceDB failed.
 */
export async function assertTenantObjects(
  context: IRequestContext,
  objects: readonly ISubjectReference[],
): Promise<IResult<void, IRequestError>> {
  const named = objects.filter((object) => object.id !== "*");
  const inTenant = await subjectsInTenant(context, {
    subjects: named.map((object) => ({ type: object.type, id: object.id })),
    consistency: { kind: "full" },
  });
  if (!inTenant.isOk) return inTenant;
  const outside = named.find((_object, index) => inTenant.value[index] !== true);
  if (outside === undefined) return ok(undefined);
  return err(permissionNotHeldError(`${outside.type}:${outside.id} does not belong to the organization.`));
}
