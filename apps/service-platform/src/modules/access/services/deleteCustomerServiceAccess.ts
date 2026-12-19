import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { enqueueRelationshipDelete } from "../../../repositories/enqueueRelationshipDelete.ts";
import type { IDeleteCustomerServiceAccessArgs } from "../../../interfaces/IDeleteCustomerServiceAccessArgs.ts";
import { deleteProductPermissionRows } from "../repositories/deleteProductPermissionRows.ts";

/**
 * Deletes, in the transaction of the tenant, what its customer service
 * granted: the service's permissions in the tenant's roles and given to its
 * subjects, and through the outbox every relationship of the objects of
 * those permissions and of its resources (`customer_permission:` and
 * `customer_resource:<tenant>/<slug>/…`). The same slug in another tenant
 * keeps its own.
 *
 * @param _context - The request context, unused.
 * @param input - The transaction of the tenant and the slug of the customer service.
 */
export async function deleteCustomerServiceAccess(
  _context: IRequestContext,
  input: IDeleteCustomerServiceAccessArgs,
): Promise<void> {
  const { transaction, slug } = input;
  await deleteProductPermissionRows(transaction, { product: slug });
  for (const resourceType of ["customer_permission", "customer_resource"]) {
    await enqueueRelationshipDelete(transaction, {
      filter: { resourceType, resourceIdPrefix: `${transaction.tenantId}/${slug}/` },
    });
  }
}
