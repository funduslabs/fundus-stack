import { parseFilters } from "@fundusstack/server";
import { parseInclude, readListPage } from "../../../http/serverReaders.ts";
import type { ListPage } from "@fundusstack/server";
import type { ListInvitationsQuery } from "../interfaces/ListInvitationsQuery.ts";
import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { Invitation } from "../../../interfaces/Invitation.ts";
import { invitationSortValueOf } from "../mappers/invitationSortValueOf.ts";
import { listInvitationRows } from "../repositories/listInvitationRows.ts";

/**
 * Lists the invitations of the organization, newest first by default, for
 * principals with `platform.manage_users`; for anyone else the list is
 * empty. `include=invitedBy` is accepted; included users follow later.
 */
export async function listInvitations(
  context: RequestContext,
  query: ListInvitationsQuery,
): Promise<ListPage<Invitation>> {
  const tenantId = requestTenantOf(context).id;
  parseInclude({ value: query.include, allowed: ["invitedBy"] });
  const filters = parseFilters(query);
  await assertTenantPermission(context, { permission: "platform.manage_users" });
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
