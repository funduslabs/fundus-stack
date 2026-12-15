import type { ServiceAccount } from "@fundusstack/platform-sdk";

/** How a service account is shown: `suspended` by an admin, or `expired` because `expiresAt` has passed. */
export type ServiceAccountStatus = "active" | "suspended" | "expired";

/** The badge tone of each status. */
export const STATUS_TONE = { active: "success", suspended: "warning", expired: "neutral" } as const;

/** The status of a service account as the page shows it. */
export function serviceAccountStatus(serviceAccount: ServiceAccount, now = new Date()): ServiceAccountStatus {
  const { expiresAt, status } = serviceAccount;
  if (expiresAt !== null && expiresAt !== undefined && new Date(expiresAt) <= now) return "expired";
  return status === "suspended" ? "suspended" : "active";
}
