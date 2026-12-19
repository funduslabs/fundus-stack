import type { ITeamFilters } from "../interfaces/ITeamFilters.ts";

/**
 * The filters of a team list from the parsed `filter[…]` parameters and
 * the ids the principal may see.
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
