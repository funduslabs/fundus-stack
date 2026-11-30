import type { ListPage } from "../../../http/jsonApi/interfaces/ListPage.ts";
import { readListPage } from "../../../http/jsonApi/readListPage.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { ListTokensInput } from "../interfaces/ListTokensInput.ts";
import type { Token } from "../interfaces/Token.ts";
import { tokenSortValueOf } from "../mappers/tokenSortValueOf.ts";
import { listOpenTokenRows } from "../repositories/listOpenTokenRows.ts";
import { holderAllows } from "./holderAllows.ts";

/**
 * Lists the tokens of a user or service account that are not revoked,
 * oldest first by default. Without the right to see them (the user itself
 * or `platform.manage_users`; `platform.manage_service_accounts`) the list
 * is empty, like for a holder that does not exist.
 */
export async function listTokens(context: RequestContext, input: ListTokensInput): Promise<ListPage<Token>> {
  const tenantId = requestTenantOf(context).id;
  const permitted = await holderAllows(context, { holder: input.holder, action: "view" });
  return withTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      readListPage({
        query: input.query,
        sortable: ["createdAt", "lastUsedAt"],
        defaultSort: [{ field: "createdAt", direction: "ascending" }],
        timestampFields: ["createdAt", "lastUsedAt"],
        readRows: async (request) =>
          permitted ? listOpenTokenRows(transaction, { ...request, subjectId: input.holder.id }) : [],
        valueOf: tokenSortValueOf,
      }),
  });
}
