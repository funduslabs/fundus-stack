import type { IResult } from "@fundusstack/core";
import { readListPage, type IListPage, type IRequestError } from "@fundusstack/server";
import { readPermittedUser } from "../../../services/readPermittedUser.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ListUserSessionsInput } from "../interfaces/ListUserSessionsInput.ts";
import type { Session } from "../interfaces/Session.ts";
import { sessionSortValueOf } from "./sessionSortValueOf.ts";
import { listActiveSessionRows } from "../repositories/listActiveSessionRows.ts";

/**
 * Lists the sessions of a user that have not ended, oldest first by
 * default. Needs `user#view_credentials`, which the user itself and its
 * admins have (`403`); an unknown user is `404`.
 *
 * @param context - The context of the request.
 * @param input - The user and the query of the page.
 * @returns The page, or why it cannot be listed.
 */
export async function listUserSessions(
  context: RequestContext,
  input: ListUserSessionsInput,
): Promise<IResult<IListPage<Session>, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const user = await readPermittedUser(context, { userId: input.userId, permission: "view_credentials" });
  if (!user.isOk) return user;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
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
