import type { IApplicationStatus } from "../interfaces/IApplicationStatus.ts";

/**
 * Whether a `filter[status]` value is a status of applications; other
 * values match no application.
 *
 * @param status - The value of the filter.
 * @returns Whether it is a status.
 */
export function isApplicationStatus(status: string): status is IApplicationStatus {
  return status === "active" || status === "blocked";
}
