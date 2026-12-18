import { readListPage } from "../../../services/readListPage.ts";
import { toHttpError, type ListPage } from "@fundusstack/server";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { findServiceAccountById } from "../../../repositories/findServiceAccountById.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ListCredentialsInput } from "../interfaces/ListCredentialsInput.ts";
import type { ServiceAccountCredential } from "../interfaces/ServiceAccountCredential.ts";
import { credentialSortValueOf } from "./credentialSortValueOf.ts";
import { listOpenCredentialRows } from "../repositories/listOpenCredentialRows.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Lists the credentials of a service account that are not revoked, oldest
 * first by default. Needs `platform.manage_service_accounts` (`403`); an
 * account the organization does not have is `404`.
 */
export async function listServiceAccountCredentials(
  context: RequestContext,
  input: ListCredentialsInput,
): Promise<ListPage<ServiceAccountCredential>> {
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.manage_service_accounts" }));
  return withTenantTransaction(context, {
    tenantId: orThrowHttpError(requestTenantOf(context)).id,
    work: async (transaction) => {
      const { serviceAccountId } = input;
      const account = await findServiceAccountById(transaction, { serviceAccountId });
      if (account === undefined) throw toHttpError(notFoundError("The service account"));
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
