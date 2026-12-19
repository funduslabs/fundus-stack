import type { PLATFORM_PERMISSIONS } from "../constants/PLATFORM_PERMISSIONS.ts";

/**
 * The id of one of the platform's own permissions, e.g. `platform.manage_users`.
 */
export type IPlatformPermissionId = (typeof PLATFORM_PERMISSIONS)[number] extends { readonly id: infer TId }
  ? TId
  : never;
