import type { IPermissionNeeds } from "../interfaces/IPermissionNeeds.ts";

/**
 * Whether the user holds what a page or an action needs to be shown.
 *
 * @param needs Its permission and the permissions of which it needs one; neither is needed when left out.
 * @param permissions The user's tenant-wide permissions.
 * @returns Whether to show it.
 */
export function isPermitted(
  { permission, anyPermission }: IPermissionNeeds,
  permissions: readonly string[],
): boolean {
  return (
    (permission === undefined || permissions.includes(permission)) &&
    (anyPermission === undefined || anyPermission.some((id) => permissions.includes(id)))
  );
}
