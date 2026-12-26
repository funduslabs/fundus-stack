import { readRelationships, writeRelationships } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { permissionNotHeldError } from "../../../errors/permissionNotHeldError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IWriteTenantRelationshipsArgs } from "../interfaces/IWriteTenantRelationshipsArgs.ts";
import { toCustomerTenantLinks } from "./toCustomerTenantLinks.ts";
import { toObjectReference } from "./toObjectReference.ts";
import { assertTenantObjects } from "./assertTenantObjects.ts";
import { relationshipConflictError } from "./relationshipConflictError.ts";
import { spiceDbQuestionError } from "./spiceDbQuestionError.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";

/**
 * Writes a checked batch of a product's relationship updates atomically
 * (`writeProductRelationships`), with the `tenant` links of the resources
 * of customer services. An object the batch gives to the tenant must belong
 * to no other one, every other object must belong to the tenant already
 * (`403` `permission_not_held`), and a `create` of an existing
 * relationship fails the whole batch (`409` `conflict`).
 *
 * @param context - The request.
 * @param input - The updates, the objects given to the tenant and the tenant.
 * @returns The ZedToken of the write, or why nothing was written.
 */
export async function writeTenantRelationships(
  context: IRequestContext,
  input: IWriteTenantRelationshipsArgs,
): Promise<IResult<string, IRequestError>> {
  const { updates, joining, tenantId } = input;
  for (const key of joining) {
    const resource = toObjectReference(key);
    const owners = await readRelationships(useSpiceDb(), {
      filter: { resourceType: resource.type, resourceId: resource.id, relation: "tenant" },
      consistency: { kind: "full" },
    });
    if (!owners.isOk) return err(spiceDbQuestionError(owners.error));
    if (owners.value.some((owner) => owner.subject.id !== tenantId)) {
      return err(permissionNotHeldError(`${key} belongs to another organization.`));
    }
  }
  // The id of a customer_resource object names the token's tenant, so it belongs to it by construction.
  const inTenant = await assertTenantObjects(
    context,
    updates
      .flatMap((update) => [update.relationship.resource, update.relationship.subject])
      .filter((object) => object.type !== "customer_resource" && !joining.has(`${object.type}:${object.id}`)),
  );
  if (!inTenant.isOk) return inTenant;
  const written = await writeRelationships(useSpiceDb(), {
    updates: [...updates, ...toCustomerTenantLinks({ tenantId, updates })],
  });
  if (written.isOk) return ok(written.value);
  return err(
    written.error.spiceDbStatus === 409 ? relationshipConflictError() : spiceDbQuestionError(written.error),
  );
}
