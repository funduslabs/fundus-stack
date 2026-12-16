import { readListPage } from "../../../http/serverReaders.ts";
import type { ListPage } from "@fundusstack/server";
import { hasResourcePermission } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { ListCredentialsInput } from "../interfaces/ListCredentialsInput.ts";
import type { ServiceAccountCredential } from "../interfaces/ServiceAccountCredential.ts";
import { credentialSortValueOf } from "../mappers/credentialSortValueOf.ts";
import { listOpenCredentialRows } from "../repositories/listOpenCredentialRows.ts";

/**
 * Lists the credentials of a service account that are not revoked, oldest
 * first by default. Without `platform.manage_service_accounts` the list is
 * empty, like for an account that does not exist.
 */
export async function listServiceAccountCredentials(
  context: RequestContext,
  input: ListCredentialsInput,
): Promise<ListPage<ServiceAccountCredential>> {
  const tenantId = requestTenantOf(context).id;
  const permitted = await hasResourcePermission(context, {
    resource: { type: "service_account", id: input.serviceAccountId },
    permission: "manage",
  });
  return withTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      readListPage({
        query: input.query,
        sortable: ["createdAt", "lastUsedAt"],
        defaultSort: [{ field: "createdAt", direction: "ascending" }],
        timestampFields: ["createdAt", "lastUsedAt"],
        readRows: async (request) =>
          permitted
            ? listOpenCredentialRows(transaction, { ...request, subjectId: input.serviceAccountId })
            : [],
        valueOf: credentialSortValueOf,
      }),
  });
}
