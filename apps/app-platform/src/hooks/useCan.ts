import { useHost } from "../providers/HostProvider.tsx";

/** The platform's tenant-wide permissions the organisation screens look at (ADR G-0012 §6.6). */
export const PLATFORM_PERMISSIONS = {
  viewDirectory: "platform.view_directory",
  manageTeams: "platform.manage_teams",
  viewAccess: "platform.view_access",
  manageAccess: "platform.manage_access",
} as const;

/**
 * Whether the user holds a tenant-wide permission. Only for showing or
 * hiding controls: the API decides, and the screens show its refusals.
 */
export function useCan(): (permission: string) => boolean {
  const { session } = useHost();
  return (permission) => session.permissions.includes(permission);
}
