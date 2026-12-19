import type { IUserFilters } from "../interfaces/IUserFilters.ts";

/**
 * The filters of a user list from the parsed `filter[…]` parameters and
 * the ids the principal may see (narrowed by `filter[role]` to the users
 * holding one of the roles directly).
 */
export function userFiltersOf(
  filters: Readonly<Record<string, readonly string[]>>,
  visibleIds: readonly string[],
): IUserFilters {
  return {
    visibleIds,
    ids: filters["id"] ?? [],
    statuses: filters["status"] ?? [],
    emails: (filters["email"] ?? []).map((email) => email.toLowerCase()),
    externalIds: filters["externalId"] ?? [],
    managedBy: filters["managedBy"] ?? [],
    ...(filters["search"] === undefined ? {} : { search: filters["search"].join(",") }),
  };
}
