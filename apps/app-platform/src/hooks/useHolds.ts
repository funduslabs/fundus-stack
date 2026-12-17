import { useHost } from "../providers/HostProvider.tsx";

/**
 * Whether the signed-in principal holds a tenant-wide permission
 * (`platform.manage_service_accounts`). It only hides controls; the API
 * decides and the page shows its refusal.
 */
export function useHolds(permission: string): boolean {
  return useHost().session.permissions.includes(permission);
}
