import type { IResult } from "@fundusstack/core";
import {
  type IListPage,
  parseFilters,
  parseInclude,
  readListPage,
  type IRequestError,
} from "@fundusstack/server";
import type { IListTeamsQuery } from "../interfaces/IListTeamsQuery.ts";
import { lookupPermittedIds } from "../../../services/lookupPermittedIds.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ITeam } from "../interfaces/ITeam.ts";
import { teamSortValueOf } from "./teamSortValueOf.ts";
import { listTeamRows } from "../repositories/listTeamRows.ts";
import { teamFiltersOf } from "./teamFiltersOf.ts";
import { TEAM_INCLUDES } from "./TEAM_INCLUDES.ts";

/**
 * Lists the teams of the organization the principal may see (SpiceDB
 * `LookupResources` on `team#view`), filtered, sorted and paged; by default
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
  const visibleIds = await lookupPermittedIds(context, { resourceType: "team", permission: "view" });
  if (!visibleIds.isOk) return visibleIds;
  const filters = teamFiltersOf(parseFilters(query), visibleIds.value);
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) =>
      readListPage({
        query,
        sortable: ["name", "createdAt"],
        defaultSort: [{ field: "createdAt", direction: "ascending" }],
        timestampFields: ["createdAt"],
        readRows: (request) => listTeamRows(transaction, { ...filters, ...request }),
        valueOf: teamSortValueOf,
      }),
  });
}
