import type { ServiceAccountFilters } from "../interfaces/ServiceAccountFilters.ts";

/**
 * The filters of a service account list from the parsed `filter[…]`
 * parameters and the ids the principal may see.
 */
export function serviceAccountFiltersOf(
  filters: Readonly<Record<string, string[]>>,
  visibleIds: readonly string[],
): ServiceAccountFilters {
  return {
    visibleIds,
    statuses: filters["status"] ?? [],
    ownerIds: filters["owner"] ?? [],
    ...(filters["search"] === undefined ? {} : { search: filters["search"].join(",") }),
    now: new Date(),
  };
}
