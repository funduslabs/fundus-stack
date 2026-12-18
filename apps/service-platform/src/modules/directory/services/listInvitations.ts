import { parseFilters } from "@fundusstack/server";
import { parseInclude } from "../../../services/parseInclude.ts";
import { readListPage } from "../../../services/readListPage.ts";
import type { ListPage } from "@fundusstack/server";
import type { ListInvitationsQuery } from "../interfaces/ListInvitationsQuery.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Invitation } from "../../../interfaces/Invitation.ts";
import { invitationSortValueOf } from "./invitationSortValueOf.ts";
import { listInvitationRows } from "../repositories/listInvitationRows.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Lists the invitations of the organization, newest first by default, for
 * principals with `platform.manage_users`; for anyone else the list is
 * empty. `include=invitedBy` is accepted; included users follow later.
 */
export async function listInvitations(
  context: RequestContext,
  query: ListInvitationsQuery,
): Promise<ListPage<Invitation>> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  parseInclude({ value: query.include, allowed: ["invitedBy"] });
  const filters = parseFilters(query);
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.manage_users" }));
  return withTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      readListPage({
        query,
        sortable: ["createdAt", "expiresAt"],
        defaultSort: [{ field: "createdAt", direction: "descending" }],
        timestampFields: ["createdAt", "expiresAt"],
        readRows: async (request) =>
          listInvitationRows(transaction, {
            statuses: filters["status"] ?? [],
            emails: (filters["email"] ?? []).map((email) => email.toLowerCase()),
            ...request,
          }),
        valueOf: invitationSortValueOf,
      }),
  });
}
