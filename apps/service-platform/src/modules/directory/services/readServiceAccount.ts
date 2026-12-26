import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { hasResourcePermission } from "../../../services/hasResourcePermission.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { permissionMissingError } from "../../../errors/permissionMissingError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IServiceAccount } from "../../../interfaces/IServiceAccount.ts";
import type { IServiceAccountId } from "../../../interfaces/IServiceAccountId.ts";
import { findServiceAccountById } from "../../../repositories/findServiceAccountById.ts";

/**
 * Reads one service account of the organization, loaded with the tenant
 * filter (`404`), then checked: `service_account#view`, which the account
 * itself and holders of `platform.view_directory` have (`403`).
 *
 * @param context - The context of the request.
 * @param input - The service account.
 * @returns The service account, or why it cannot be read.
 */
export async function readServiceAccount(
  context: IRequestContext,
  input: IServiceAccountId,
): Promise<IResult<IServiceAccount, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const serviceAccount = await runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const found = await findServiceAccountById(transaction, input);
      return found === undefined ? err(notFoundError("The service account")) : ok(found);
    },
  });
  if (!serviceAccount.isOk) return serviceAccount;
  const resource = { type: "service_account", id: serviceAccount.value.id };
  const permitted = await hasResourcePermission(context, { resource, permission: "view" });
  if (!permitted.isOk) return permitted;
  return permitted.value ? serviceAccount : err(permissionMissingError());
}
