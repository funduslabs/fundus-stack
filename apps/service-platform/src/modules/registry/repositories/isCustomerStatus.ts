import type { ICustomerService } from "../../../interfaces/ICustomerService.ts";

/**
 * Whether a `filter[status]` value is a status of customer services and
 * customer modules; other values match none.
 *
 * @param status - The value of the filter.
 * @returns Whether it is a status.
 */
export function isCustomerStatus(status: string): status is ICustomerService["status"] {
  return status === "active" || status === "disabled";
}
