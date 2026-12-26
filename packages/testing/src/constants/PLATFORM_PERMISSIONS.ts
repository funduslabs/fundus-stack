/**
 * The platform permissions the base schema refers to (`composeSchema` of
 * `@fundusstack/server-sdk/spicedb`), plus `platform.view_access`
 * and those only owners hold until assigned.
 */
export const PLATFORM_PERMISSIONS = [
  "platform.view_directory",
  "platform.manage_users",
  "platform.manage_service_accounts",
  "platform.manage_teams",
  "platform.view_access",
  "platform.manage_access",
  "platform.manage_modules",
  "platform.develop_modules",
  "platform.manage_services",
  "platform.manage_secrets",
] as const;
