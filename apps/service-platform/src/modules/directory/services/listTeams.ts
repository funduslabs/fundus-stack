import type { IResult } from "@fundusstack/platform-sdk/core";
import {
  type IListPage,
  parseFilters,
  parseInclude,
  readListPage,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IListTeamsQuery } from "../interfaces/IListTeamsQuery.ts";
import { lookupListVisibility } from "../../../services/lookupListVisibility.ts";
import { readVisibleRows } from "../../../services/readVisibleRows.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ITeam } from "../interfaces/ITeam.ts";
import { teamSortValueOf } from "./teamSortValueOf.ts";
import { listTeamRows } from "../repositories/listTeamRows.ts";
import { teamFiltersOf } from "./teamFiltersOf.ts";
import { TEAM_INCLUDES } from "./TEAM_INCLUDES.ts";

/**
 * Lists the teams of the organization the principal may see (`team#view`,
 * by `lookupListVisibility` and `readVisibleRows`), filtered, sorted and paged; by default
 * oldest first. `include` is checked and accepted; included resources
 * follow with the relationships' owners.
 *
 * @param context - The context of the request.
 * @param query - The validated query.
 * @returns The page, or why it cannot be read.
 */
export async function listTeams(
  context: IRequestContext,
  query: IListTeamsQuery,
): Promise<IResult<IListPage<ITeam>, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const include = parseInclude({ value: query.include, allowed: TEAM_INCLUDES });
  if (!include.isOk) return include;
  const permission = { resourceType: "team", permission: "view" } as const;
  const visibility = await lookupListVisibility(context, permission);
  if (!visibility.isOk) return visibility;
  const filters = parseFilters(query);
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) =>
      readListPage({
        query,
        sortable: ["name", "createdAt"],
        defaultSort: [{ field: "createdAt", direction: "ascending" }],
        timestampFields: ["createdAt"],
        readRows: (request) =>
          readVisibleRows(context, {
            ...permission,
            visibility: visibility.value,
            request,
            readRows: (rowsRequest, visibleIds) =>
              listTeamRows(transaction, { ...teamFiltersOf(filters, visibleIds), ...rowsRequest }),
            valueOf: teamSortValueOf,
          }),
        valueOf: teamSortValueOf,
      }),
  });
}
