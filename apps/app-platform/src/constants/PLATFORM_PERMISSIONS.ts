/** The platform's tenant-wide permissions the organisation screens look at (ADR G-0012 §6.6). */
export const PLATFORM_PERMISSIONS = {
  viewDirectory: "platform.view_directory",
  manageTeams: "platform.manage_teams",
  viewAccess: "platform.view_access",
  manageAccess: "platform.manage_access",
} as const;
