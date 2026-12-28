import type { ITeamFilters } from "../interfaces/ITeamFilters.ts";

/**
 * The filters of a team list from the parsed `filter[…]` parameters and
 * the ids the principal may see.
 *
 * @param filters - The values of each `filter[…]` parameter, by name.
 * @param visibleIds - The ids of the teams the principal may see, or `undefined` for every one of the tenant.
 * @returns The filters of the team query.
 */
export function teamFiltersOf(
  filters: Readonly<Record<string, readonly string[]>>,
  visibleIds: readonly string[] | undefined,
): ITeamFilters {
  return {
    visibleIds,
    ids: filters["id"] ?? [],
    parents: filters["parent"] ?? [],
    externalIds: filters["externalId"] ?? [],
    managedBy: filters["managedBy"] ?? [],
    ...(filters["search"] === undefined ? {} : { search: filters["search"].join(",") }),
    ...(filters["nameOrMember"] === undefined ? {} : { nameOrMember: filters["nameOrMember"].join(",") }),
  };
}
