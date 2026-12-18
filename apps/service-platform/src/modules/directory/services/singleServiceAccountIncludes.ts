/**
 * Relationships of one service account that `include` may name; others are ignored.
 */
export const singleServiceAccountIncludes: readonly string[] = [
  "owner",
  "teams",
  "roles",
  "permissions",
  "effectivePermissions",
] as const;
