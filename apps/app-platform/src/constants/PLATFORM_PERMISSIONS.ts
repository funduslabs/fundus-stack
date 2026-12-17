/**
 * The platform's tenant-wide permissions the host's screens and navigation
 * look at (ADR G-0012 §6.6 and §7.4).
 */
export const PLATFORM_PERMISSIONS = {
  viewDirectory: "platform.view_directory",
  manageTeams: "platform.manage_teams",
  viewAccess: "platform.view_access",
  manageAccess: "platform.manage_access",
  manageApplications: "platform.manage_applications",
  manageServices: "platform.manage_services",
  manageModules: "platform.manage_modules",
  manageWebhooks: "platform.manage_webhooks",
  manageOrganization: "platform.manage_organization",
} as const;
