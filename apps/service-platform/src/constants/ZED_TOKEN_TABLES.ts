/**
 * The tables that store the ZedToken of a platform resource's last
 * relationship write, by SpiceDB object type. A check of another type
 * finds no stored token.
 */
export const ZED_TOKEN_TABLES = {
  user: "directory_user",
  service_account: "directory_service_account",
  team: "directory_team",
  role: "access_role",
} as const;
