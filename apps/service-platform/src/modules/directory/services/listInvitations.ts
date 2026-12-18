import type { IResult } from "@fundusstack/core";
import {
  type IListPage,
  parseFilters,
  parseInclude,
  readListPage,
  type IRequestError,
} from "@fundusstack/server";
import type { ListInvitationsQuery } from "../interfaces/ListInvitationsQuery.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Invitation } from "../../../interfaces/Invitation.ts";
import { invitationSortValueOf } from "./invitationSortValueOf.ts";
import { listInvitationRows } from "../repositories/listInvitationRows.ts";

/**
 * Lists the invitations of the organization, newest first by default, for
 * principals with `platform.manage_users`; for anyone else the list is
 * empty. `include=invitedBy` is accepted; included users follow later.
 *
 * @param context - The context of the request.
 * @param query - The validated query.
 * @returns The page, or why it cannot be read.
 */
export async function listInvitations(
  context: RequestContext,
  query: ListInvitationsQuery,
): Promise<IResult<IListPage<Invitation>, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const include = parseInclude({ value: query.include, allowed: ["invitedBy"] });
  if (!include.isOk) return include;
  const filters = parseFilters(query);
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_users" });
  if (!permitted.isOk) return permitted;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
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
