import { parseFilters } from "@fundusstack/server";
import { parseInclude } from "../../../services/parseInclude.ts";
import { readListPage } from "../../../services/readListPage.ts";
import type { ListPage } from "@fundusstack/server";
import type { ListTeamsQuery } from "../interfaces/ListTeamsQuery.ts";
import { lookupPermittedIds } from "../../../services/lookupPermittedIds.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Team } from "../interfaces/Team.ts";
import { teamSortValueOf } from "./teamSortValueOf.ts";
import { listTeamRows } from "../repositories/listTeamRows.ts";
import { teamFiltersOf } from "./teamFiltersOf.ts";
import { teamIncludes } from "./teamIncludes.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Lists the teams of the organization the principal may see (SpiceDB
 * `LookupResources` on `team#view`), filtered, sorted and paged; by default
 * oldest first. `include` is checked and accepted; included resources
 * follow with the relationships' owners.
 */
export async function listTeams(context: RequestContext, query: ListTeamsQuery): Promise<ListPage<Team>> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  parseInclude({ value: query.include, allowed: teamIncludes });
  const filters = teamFiltersOf(
    parseFilters(query),
    orThrowHttpError(await lookupPermittedIds(context, { resourceType: "team", permission: "view" })),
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
