import type { platformPermissions } from "../constants/platformPermissions.ts";

/**
 * The id of one of the platform's own permissions, e.g. `platform.manage_users`.
 */
export type IPlatformPermissionId = (typeof platformPermissions)[number]["id"];
