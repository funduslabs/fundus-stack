import { readListPage } from "../../../http/serverReaders.ts";
import type { ListPage } from "@fundusstack/server";
import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { findServiceAccountById } from "../../../repositories/findServiceAccountById.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { ListCredentialsInput } from "../interfaces/ListCredentialsInput.ts";
import type { ServiceAccountCredential } from "../interfaces/ServiceAccountCredential.ts";
import { credentialSortValueOf } from "../mappers/credentialSortValueOf.ts";
import { listOpenCredentialRows } from "../repositories/listOpenCredentialRows.ts";

/**
 * Lists the credentials of a service account that are not revoked, oldest
 * first by default. Needs `platform.manage_service_accounts` (`403`); an
 * account the organization does not have is `404`.
 */
export async function listServiceAccountCredentials(
  context: RequestContext,
  input: ListCredentialsInput,
): Promise<ListPage<ServiceAccountCredential>> {
  await assertTenantPermission(context, { permission: "platform.manage_service_accounts" });
  return withTenantTransaction(context, {
    tenantId: requestTenantOf(context).id,
    work: async (transaction) => {
      const { serviceAccountId } = input;
      const account = await findServiceAccountById(transaction, { serviceAccountId });
      if (account === undefined) throw notFoundError("The service account");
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
