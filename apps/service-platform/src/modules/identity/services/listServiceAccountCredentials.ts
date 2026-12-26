import { err, type IResult } from "@fundusstack/platform-sdk/core";
import { readListPage, type IListPage, type IRequestError } from "@fundusstack/server-sdk/http";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { findServiceAccountById } from "../../../repositories/findServiceAccountById.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IListServiceAccountCredentialsArgs } from "../interfaces/IListServiceAccountCredentialsArgs.ts";
import type { IServiceAccountCredential } from "../interfaces/IServiceAccountCredential.ts";
import { credentialSortValueOf } from "./credentialSortValueOf.ts";
import { listOpenCredentialRows } from "../repositories/listOpenCredentialRows.ts";

/**
 * Lists the credentials of a service account that are not revoked, oldest
 * first by default. Needs `platform.manage_service_accounts` (`403`); an
 * account the organization does not have is `404`.
 *
 * @param context - The context of the request.
 * @param input - The service account and the query of the page.
 * @returns The page, or why it cannot be listed.
 */
export async function listServiceAccountCredentials(
  context: IRequestContext,
  input: IListServiceAccountCredentialsArgs,
): Promise<IResult<IListPage<IServiceAccountCredential>, IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_service_accounts" });
  if (!permitted.isOk) return permitted;
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const { serviceAccountId } = input;
      const account = await findServiceAccountById(transaction, { serviceAccountId });
      if (account === undefined) return err(notFoundError("The service account"));
      return readListPage({
        query: input.query,
        sortable: ["createdAt", "lastUsedAt"],
        defaultSort: [{ field: "createdAt", direction: "ascending" }],
        timestampFields: ["createdAt", "lastUsedAt"],
        readRows: (request) =>
          listOpenCredentialRows(transaction, { ...request, subjectId: serviceAccountId }),
        valueOf: credentialSortValueOf,
      });
    },
  });
}
