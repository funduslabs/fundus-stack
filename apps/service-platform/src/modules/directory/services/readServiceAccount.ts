import { hasResourcePermission } from "../../../shared/authorization/hasResourcePermission.ts";
import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { permissionMissingError } from "../../../shared/authorization/permissionMissingError.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { ServiceAccount } from "../../../interfaces/ServiceAccount.ts";
import type { ServiceAccountIdInput } from "../../../interfaces/ServiceAccountIdInput.ts";
import { findServiceAccountById } from "../../../repositories/findServiceAccountById.ts";

/**
 * Reads one service account of the organization, loaded with the tenant
 * filter (`404`), then checked: `service_account#view`, which the account
 * itself and holders of `platform.view_directory` have (`403`).
 */
export async function readServiceAccount(
  context: RequestContext,
  input: ServiceAccountIdInput,
): Promise<ServiceAccount> {
  const tenantId = requestTenantOf(context).id;
  const serviceAccount = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findServiceAccountById(transaction, input),
  });
  if (serviceAccount === undefined) throw notFoundError("The service account");
  const resource = { type: "service_account", id: serviceAccount.id };
  if (!(await hasResourcePermission(context, { resource, permission: "view" }))) {
    throw permissionMissingError();
  }
  return serviceAccount;
}
