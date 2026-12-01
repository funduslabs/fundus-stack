import { hasResourcePermission, notFoundError } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { ServiceAccount } from "../interfaces/ServiceAccount.ts";
import type { ServiceAccountIdInput } from "../interfaces/ServiceAccountIdInput.ts";
import { findServiceAccountById } from "../repositories/findServiceAccountById.ts";

/**
 * Reads one service account of the organization: loaded with the tenant
 * filter, then checked (`service_account#view`: the account itself or
 * `platform.view_directory`); a missing or denied account is `404`.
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
  const visible =
    serviceAccount !== undefined &&
    (await hasResourcePermission(context, {
      resource: { type: "service_account", id: serviceAccount.id },
      permission: "view",
    }));
  if (!visible) throw notFoundError("The service account");
  return serviceAccount;
}
