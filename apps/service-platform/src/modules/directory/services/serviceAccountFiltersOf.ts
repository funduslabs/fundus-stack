import type { IServiceAccountFilters } from "../interfaces/IServiceAccountFilters.ts";

/**
 * The filters of a service account list from the parsed `filter[…]`
 * parameters and the ids the principal may see.
 */
export function serviceAccountFiltersOf(
  filters: Readonly<Record<string, readonly string[]>>,
  visibleIds: readonly string[],
): IServiceAccountFilters {
  return {
    visibleIds,
    statuses: filters["status"] ?? [],
    ownerIds: filters["owner"] ?? [],
    ...(filters["search"] === undefined ? {} : { search: filters["search"].join(",") }),
    now: new Date(),
  };
}
