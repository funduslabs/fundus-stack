import type { TenantPermission } from "../../../interfaces/TenantPermission.ts";

/**
 * Input of `requirePermissionHeld`.
 */
export interface PermissionHeldInput {
  /** The right the caller must hold, e.g. `platform.manage_access`. */
  readonly permission: TenantPermission;
  /** The detail of the `403` when the caller does not hold it. */
  readonly detail: string;
}
