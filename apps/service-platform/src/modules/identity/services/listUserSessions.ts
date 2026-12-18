import { readListPage } from "../../../services/readListPage.ts";
import type { ListPage } from "@fundusstack/server";
import { readPermittedUser } from "../../../services/readPermittedUser.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ListUserSessionsInput } from "../interfaces/ListUserSessionsInput.ts";
import type { Session } from "../interfaces/Session.ts";
import { sessionSortValueOf } from "./sessionSortValueOf.ts";
import { listActiveSessionRows } from "../repositories/listActiveSessionRows.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Lists the sessions of a user that have not ended, oldest first by
 * default. Needs `user#view_credentials`, which the user itself and its
 * admins have (`403`); an unknown user is `404`.
 */
export async function listUserSessions(
  context: RequestContext,
  input: ListUserSessionsInput,
): Promise<ListPage<Session>> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  orThrowHttpError(
    await readPermittedUser(context, { userId: input.userId, permission: "view_credentials" }),
  );
  return withTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      readListPage({
        query: input.query,
        sortable: ["createdAt", "lastActiveAt"],
        defaultSort: [{ field: "createdAt", direction: "ascending" }],
        timestampFields: ["createdAt", "lastActiveAt"],
        readRows: (request) => listActiveSessionRows(transaction, { ...request, subjectId: input.userId }),
        valueOf: sessionSortValueOf,
      }),
  });
}
