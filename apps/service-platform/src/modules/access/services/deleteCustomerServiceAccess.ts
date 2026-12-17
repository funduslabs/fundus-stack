import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { enqueueRelationshipDelete } from "../../../shared/outbox/index.ts";
import type { CustomerServiceAccessInput } from "../../../interfaces/CustomerServiceAccessInput.ts";
import { deleteProductPermissionRows } from "../repositories/deleteProductPermissionRows.ts";

/**
 * Deletes, in the transaction of the tenant, what its customer service
 * granted: the service's permissions in the tenant's roles and given to its
 * subjects, and through the outbox every relationship of the objects of
 * those permissions (`customer_permission:<tenant>/<slug>/…`). The same slug
 * in another tenant keeps its own.
 */
export async function deleteCustomerServiceAccess(
  _context: RequestContext,
  input: CustomerServiceAccessInput,
): Promise<void> {
  const { transaction, slug } = input;
  await deleteProductPermissionRows(transaction, { product: slug });
  await enqueueRelationshipDelete(transaction, {
    filter: { resourceType: "customer_permission", resourceIdPrefix: `${transaction.tenantId}/${slug}/` },
  });
}
