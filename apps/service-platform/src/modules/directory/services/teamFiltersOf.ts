import type { ITeamFilters } from "../interfaces/ITeamFilters.ts";

/**
 * The filters of a team list from the parsed `filter[…]` parameters and
 * the ids the principal may see.
 *
 * @param filters - The values of each `filter[…]` parameter, by name.
 * @param visibleIds - The ids of the teams the principal may see.
 * @returns The filters of the team query.
 */
export function teamFiltersOf(
  filters: Readonly<Record<string, readonly string[]>>,
  visibleIds: readonly string[],
): ITeamFilters {
  return {
    visibleIds,
    ids: filters["id"] ?? [],
    parents: filters["parent"] ?? [],
    externalIds: filters["externalId"] ?? [],
    managedBy: filters["managedBy"] ?? [],
    ...(filters["search"] === undefined ? {} : { search: filters["search"].join(",") }),
  };
}
