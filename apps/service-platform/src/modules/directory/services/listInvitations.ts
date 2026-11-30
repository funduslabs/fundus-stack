import type { ListInvitationsQueryParameters } from "../../../generated/interfaces/ListInvitationsQueryParameters.ts";
import type { ListPage } from "../../../http/jsonApi/interfaces/ListPage.ts";
import { parseFilters } from "../../../http/jsonApi/parseFilters.ts";
import { parseInclude } from "../../../http/jsonApi/parseInclude.ts";
import { readListPage } from "../../../http/jsonApi/readListPage.ts";
import { hasTenantPermission } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { Invitation } from "../interfaces/Invitation.ts";
import { invitationSortValueOf } from "../mappers/invitationSortValueOf.ts";
import { listInvitationRows } from "../repositories/listInvitationRows.ts";

/**
 * Lists the invitations of the organization, newest first by default, for
 * principals with `platform.manage_users`; for anyone else the list is
 * empty. `include=invitedBy` is accepted; included users follow later.
 */
export async function listInvitations(
  context: RequestContext,
  query: ListInvitationsQueryParameters,
): Promise<ListPage<Invitation>> {
  const tenantId = requestTenantOf(context).id;
  parseInclude({ value: query.include, allowed: ["invitedBy"] });
  const filters = parseFilters(query);
  const permitted = await hasTenantPermission(context, { permission: "platform.manage_users" });
  return withTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      readListPage({
        query,
        sortable: ["createdAt", "expiresAt"],
        defaultSort: [{ field: "createdAt", direction: "descending" }],
        timestampFields: ["createdAt", "expiresAt"],
        readRows: async (request) =>
          permitted
            ? listInvitationRows(transaction, {
                statuses: filters["status"] ?? [],
                emails: (filters["email"] ?? []).map((email) => email.toLowerCase()),
                ...request,
              })
            : [],
        valueOf: invitationSortValueOf,
      }),
  });
}
