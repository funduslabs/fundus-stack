/**
 * The platform permissions the base schema refers to (`composeSchema` of
 * `@fundusstack/authz`), plus `platform.view_access`
 * and those only owners hold until assigned.
 */
export const platformPermissions = [
  "platform.view_directory",
  "platform.manage_users",
  "platform.manage_service_accounts",
  "platform.manage_teams",
  "platform.create_personal_access_token",
  "platform.view_access",
  "platform.manage_modules",
  "platform.develop_modules",
  "platform.manage_services",
] as const;
