import type { Platform } from "../../../interfaces/Platform.ts";

/**
 * The key of a user's recently used secrets in `localStorage`.
 *
 * @param platform The platform object, for the user and the tenant.
 * @returns The key, one per user and tenant.
 */
export function recentSecretsKey({ tenant, principal }: Pick<Platform, "tenant" | "principal">): string {
  return `fundus-recent-secrets:${tenant.id}:${principal.id}`;
}
