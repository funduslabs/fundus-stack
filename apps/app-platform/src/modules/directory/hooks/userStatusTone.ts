import type { User } from "@fundusstack/platform-sdk";

/**
 * The badge tone of a user's status.
 *
 * @param status The status; none counts as active.
 * @returns `neutral` for a deactivated user, else `success`.
 */
export function userStatusTone(status: User["status"]): "success" | "neutral" {
  return status === "deactivated" ? "neutral" : "success";
}
