import type { TeamFilters } from "../interfaces/TeamFilters.ts";

/**
 * The filters of a team list from the parsed `filter[…]` parameters and
 * the ids the principal may see.
 */
export function teamFiltersOf(
  filters: Readonly<Record<string, string[]>>,
  visibleIds: readonly string[],
): TeamFilters {
  return {
    visibleIds,
    ids: filters["id"] ?? [],
    parents: filters["parent"] ?? [],
    externalIds: filters["externalId"] ?? [],
    managedBy: filters["managedBy"] ?? [],
    ...(filters["search"] === undefined ? {} : { search: filters["search"].join(",") }),
  };
}
