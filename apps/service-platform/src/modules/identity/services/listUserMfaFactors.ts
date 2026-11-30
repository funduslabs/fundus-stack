import type { ListPage } from "../../../http/jsonApi/interfaces/ListPage.ts";
import { readListPage } from "../../../http/jsonApi/readListPage.ts";
import { hasResourcePermission } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { ListUserMfaFactorsInput } from "../interfaces/ListUserMfaFactorsInput.ts";
import type { MfaFactor } from "../interfaces/MfaFactor.ts";
import { mfaFactorSortValueOf } from "../mappers/mfaFactorSortValueOf.ts";
import { listMfaFactorRows } from "../repositories/listMfaFactorRows.ts";

/**
 * Lists the authenticator apps of a user, oldest first, for the user
 * itself or an admin who resets one (`user#view_credentials`). For anyone
 * else the list is empty, like for a user that does not exist.
 */
export async function listUserMfaFactors(
  context: RequestContext,
  input: ListUserMfaFactorsInput,
): Promise<ListPage<MfaFactor>> {
  const tenantId = requestTenantOf(context).id;
  const permitted = await hasResourcePermission(context, {
    resource: { type: "user", id: input.userId },
    permission: "view_credentials",
  });
  return withTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      readListPage({
        query: input.query,
        sortable: [],
        defaultSort: [{ field: "createdAt", direction: "ascending" }],
        timestampFields: ["createdAt"],
        readRows: async (request) =>
          permitted ? listMfaFactorRows(transaction, { ...request, subjectId: input.userId }) : [],
        valueOf: mfaFactorSortValueOf,
      }),
  });
}
