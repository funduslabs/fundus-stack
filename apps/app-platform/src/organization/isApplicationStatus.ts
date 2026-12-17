import { APPLICATION_STATUSES } from "./APPLICATION_STATUSES.ts";
import type { IApplicationStatus } from "./IApplicationStatus.ts";

/**
 * Whether a value of the status filter is a status of an application.
 *
 * @param value The value.
 * @returns Whether it is `active` or `blocked`.
 */
export function isApplicationStatus(value: string): value is IApplicationStatus {
  return APPLICATION_STATUSES.some((status) => status === value);
}
