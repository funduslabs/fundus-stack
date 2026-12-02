/**
 * The platform permissions the base schema refers to (`composeSchema` of
 * `@funduslabs/authz`), plus `platform.view_access`.
 */
export const platformPermissions = [
  "platform.view_directory",
  "platform.manage_users",
  "platform.manage_service_accounts",
  "platform.manage_teams",
  "platform.create_personal_access_token",
  "platform.view_access",
] as const;
