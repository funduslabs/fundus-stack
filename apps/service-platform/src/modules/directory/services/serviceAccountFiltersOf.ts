import type { IServiceAccountFilters } from "../interfaces/IServiceAccountFilters.ts";

/**
 * The filters of a service account list from the parsed `filter[…]`
 * parameters and the ids the principal may see.
 *
 * @param filters - The values of each `filter[…]` parameter, by name.
 * @param visibleIds - The ids of the service accounts the principal may see.
 * @returns The filters, with the current time to tell expired accounts.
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
