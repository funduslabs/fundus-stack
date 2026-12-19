/**
 * Relationships of one service account that `include` may name; others are ignored.
 */
export const SINGLE_SERVICE_ACCOUNT_INCLUDES: readonly string[] = [
  "owner",
  "teams",
  "roles",
  "permissions",
  "effectivePermissions",
] as const;
