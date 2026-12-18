import { toHttpError } from "@fundusstack/server";
import type { SubjectReference } from "@fundusstack/authz";
import { permissionNotHeldError } from "../../../errors/permissionNotHeldError.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { subjectsInTenant } from "./subjectsInTenant.ts";

/**
 * Throws `403` `permission_not_held` unless every object belongs to the
 * request's tenant (the tenant itself, or an object whose `tenant`
 * relation names it); wildcards (`user:*`) are left alone, since every
 * permission ends with `& tenant->member`.
 */
export async function assertTenantObjects(
  context: RequestContext,
  objects: readonly SubjectReference[],
): Promise<void> {
  const named = objects.filter((object) => object.id !== "*");
  const inTenant = await subjectsInTenant(context, {
    subjects: named.map((object) => ({ type: object.type, id: object.id })),
    consistency: { kind: "full" },
  });
  const outside = named.find((_object, index) => inTenant[index] !== true);
  if (outside !== undefined) {
    throw toHttpError(
      permissionNotHeldError(`${outside.type}:${outside.id} does not belong to the organization.`),
    );
  }
}
