import type { ListTeamsQueryParameters } from "../../../generated/interfaces/ListTeamsQueryParameters.ts";
import type { ListPage } from "../../../http/jsonApi/interfaces/ListPage.ts";
import { parseFilters } from "../../../http/jsonApi/parseFilters.ts";
import { parseInclude } from "../../../http/jsonApi/parseInclude.ts";
import { readListPage } from "../../../http/jsonApi/readListPage.ts";
import { lookupPermittedIds } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { Team } from "../interfaces/Team.ts";
import { teamSortValueOf } from "../mappers/teamSortValueOf.ts";
import { listTeamRows } from "../repositories/listTeamRows.ts";
import { teamFiltersOf } from "./teamFiltersOf.ts";
import { teamIncludes } from "./teamIncludes.ts";

/**
 * Lists the teams of the organization the principal may see (SpiceDB
 * `LookupResources` on `team#view`), filtered, sorted and paged; by default
 * oldest first. `include` is checked and accepted; included resources
 * follow with the relationships' owners.
 */
export async function listTeams(
  context: RequestContext,
  query: ListTeamsQueryParameters,
): Promise<ListPage<Team>> {
  const tenantId = requestTenantOf(context).id;
  parseInclude({ value: query.include, allowed: teamIncludes });
  const filters = teamFiltersOf(
    parseFilters(query),
    await lookupPermittedIds(context, { resourceType: "team", permission: "view" }),
  );
  return withTenantTransaction(context, {
    tenantId,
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
