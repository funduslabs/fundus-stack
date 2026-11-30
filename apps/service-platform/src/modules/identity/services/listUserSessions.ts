import type { ListPage } from "../../../http/jsonApi/interfaces/ListPage.ts";
import { readListPage } from "../../../http/jsonApi/readListPage.ts";
import { hasResourcePermission } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { ListUserSessionsInput } from "../interfaces/ListUserSessionsInput.ts";
import type { Session } from "../interfaces/Session.ts";
import { sessionSortValueOf } from "../mappers/sessionSortValueOf.ts";
import { listActiveSessionRows } from "../repositories/listActiveSessionRows.ts";

/**
 * Lists the sessions of a user that have not ended, oldest first by
 * default. Without `user#view_credentials` (the user itself or an admin)
 * the list is empty, like for a user that does not exist.
 */
export async function listUserSessions(
  context: RequestContext,
  input: ListUserSessionsInput,
): Promise<ListPage<Session>> {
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
        sortable: ["createdAt", "lastActiveAt"],
        defaultSort: [{ field: "createdAt", direction: "ascending" }],
        timestampFields: ["createdAt", "lastActiveAt"],
        readRows: async (request) =>
          permitted ? listActiveSessionRows(transaction, { ...request, subjectId: input.userId }) : [],
        valueOf: sessionSortValueOf,
      }),
  });
}
