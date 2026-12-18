import { toHttpError } from "@fundusstack/server";
import { hasResourcePermission } from "../../../services/hasResourcePermission.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { permissionMissingError } from "../../../errors/permissionMissingError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ServiceAccount } from "../../../interfaces/ServiceAccount.ts";
import type { ServiceAccountIdInput } from "../../../interfaces/ServiceAccountIdInput.ts";
import { findServiceAccountById } from "../../../repositories/findServiceAccountById.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Reads one service account of the organization, loaded with the tenant
 * filter (`404`), then checked: `service_account#view`, which the account
 * itself and holders of `platform.view_directory` have (`403`).
 */
export async function readServiceAccount(
  context: RequestContext,
  input: ServiceAccountIdInput,
): Promise<ServiceAccount> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const serviceAccount = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findServiceAccountById(transaction, input),
  });
  if (serviceAccount === undefined) throw toHttpError(notFoundError("The service account"));
  const resource = { type: "service_account", id: serviceAccount.id };
  if (!orThrowHttpError(await hasResourcePermission(context, { resource, permission: "view" }))) {
    throw toHttpError(permissionMissingError());
  }
  return serviceAccount;
}
