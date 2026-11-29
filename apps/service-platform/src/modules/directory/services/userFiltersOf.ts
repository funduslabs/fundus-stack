import { FundusError } from "@fundusstack/core";
import type { UserFilters } from "../interfaces/UserFilters.ts";

/**
 * The filters of a user list from the parsed `filter[…]` parameters and
 * the ids the principal may see. `filter[role]` needs role assignments,
 * which do not exist yet, so it is a `400` until they do.
 */
export function userFiltersOf(
  filters: Readonly<Record<string, string[]>>,
  visibleIds: readonly string[],
): UserFilters {
  if (filters["role"] !== undefined) {
    throw new FundusError("invalid_request", "filter[role] is not supported yet.", {
      status: 400,
      details: { source: { parameter: "filter[role]" } },
    });
  }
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
