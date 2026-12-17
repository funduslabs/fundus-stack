import { USERS_API_PATH } from "../constants/USERS_API_PATH.ts";

/**
 * The path of a user in the platform API.
 *
 * @param userId The user's id.
 * @returns `/api/platform/v1/organization/users/{id}`.
 */
export function userApiPathOf(userId: string): string {
  return `${USERS_API_PATH}/${userId}`;
}
