import type { IUser } from "../../../interfaces/IUser.ts";

/**
 * Whether a `filter[status]` value is a status of users; other values
 * match no user.
 *
 * @param status - The value of the filter.
 * @returns Whether it is a status.
 */
export function isUserStatus(status: string): status is IUser["status"] {
  return status === "active" || status === "deactivated";
}
