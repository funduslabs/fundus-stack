import type { IRelationshipUpdate } from "@fundusstack/server-sdk/spicedb";
import { enqueueRelationshipDelete } from "../../../repositories/enqueueRelationshipDelete.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import type { IChangeCustomerServicePermissionsArgs } from "../../../interfaces/IChangeCustomerServicePermissionsArgs.ts";
import { customerPermissionObjectOf } from "../../../services/customerPermissionObjectOf.ts";
import { deletePermissionRows } from "../repositories/deletePermissionRows.ts";

/**
 * Applies a new manifest of a customer service to the access of its tenant,
 * in the tenant's transaction (`Authorisation.md`, Permissions of
 * customers): links the object of every declared permission to the tenant
 * (`customer_permission:<tenant>/<slug>/<name>#tenant@tenant:<tenant>`), so
 * its owners hold it, and takes every permission the manifest no longer
 * declares out of the tenant's roles and from its subjects, with every
 * relationship of its object. The same slug in another tenant keeps its own.
 *
 * @param input - The transaction of the tenant, the slug, and the declared and dropped names.
 */
export async function changeCustomerServicePermissions(
  input: IChangeCustomerServicePermissionsArgs,
): Promise<void> {
  const { transaction, slug } = input;
  const tenant = { type: "tenant", id: transaction.tenantId };
  const objectOf = (name: string) =>
    customerPermissionObjectOf({ tenantId: transaction.tenantId, permission: `${slug}.${name}` });
  const updates = input.declared.flatMap((name): IRelationshipUpdate[] => {
    const resource = objectOf(name);
    return resource === undefined
      ? []
      : [{ operation: "touch", relationship: { resource, relation: "tenant", subject: tenant } }];
  });
  await enqueueRelationshipWrite(transaction, { updates });
  await deletePermissionRows(
    transaction,
    input.dropped.map((name) => `${slug}.${name}`),
  );
  for (const name of input.dropped) {
    const resource = objectOf(name);
    if (resource === undefined) continue;
    await enqueueRelationshipDelete(transaction, {
      filter: { resourceType: resource.type, resourceId: resource.id },
    });
  }
}
