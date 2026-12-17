import { useHost } from "./useHost.ts";

/**
 * Whether the user holds a tenant-wide permission. Only for showing or
 * hiding controls: the API decides, and the screens show its refusals.
 *
 * @returns The function that answers for a permission.
 */
export function useCan(): (permission: string) => boolean {
  const { session } = useHost();
  return (permission) => session.permissions.includes(permission);
}
