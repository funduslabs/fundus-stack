/**
 * The platform's tenant-wide permissions the host's screens and navigation
 * look at.
 */
export const PLATFORM_PERMISSIONS = {
  viewDirectory: "platform.view_directory",
  manageTeams: "platform.manage_teams",
  viewAccess: "platform.view_access",
  manageAccess: "platform.manage_access",
  manageApplications: "platform.manage_applications",
  manageServices: "platform.manage_services",
  manageModules: "platform.manage_modules",
  developModules: "platform.develop_modules",
  manageWebhooks: "platform.manage_webhooks",
  manageIdentityProviders: "platform.manage_identity_providers",
  manageSecrets: "platform.manage_secrets",
  manageOrganization: "platform.manage_organization",
} as const;
