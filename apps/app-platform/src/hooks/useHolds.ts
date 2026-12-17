import { useHost } from "./useHost.ts";

/**
 * Whether the signed-in principal holds a tenant-wide permission
 * (`platform.manage_service_accounts`). It only hides controls; the API
 * decides and the page shows its refusal.
 *
 * @param permission The permission.
 * @returns Whether the principal holds it.
 */
export function useHolds(permission: string): boolean {
  return useHost().session.permissions.includes(permission);
}
