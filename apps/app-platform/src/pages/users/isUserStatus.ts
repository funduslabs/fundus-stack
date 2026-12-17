import type { IUserStatus } from "./IUserStatus.ts";
import { USER_STATUSES } from "./USER_STATUSES.ts";

/**
 * Whether a value picked in the filter is a status of a user.
 *
 * @param value The value.
 * @returns `true` for `active` and `deactivated`.
 */
export function isUserStatus(value: string): value is IUserStatus {
  return USER_STATUSES.some((status) => status === value);
}
