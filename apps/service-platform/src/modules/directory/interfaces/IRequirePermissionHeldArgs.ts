import type { ITenantPermission } from "../../../interfaces/ITenantPermission.ts";

/**
 * Input of `requirePermissionHeld`.
 */
export interface IRequirePermissionHeldArgs {
  /** The right the caller must hold, e.g. `platform.manage_access`. */
  readonly permission: ITenantPermission;
  /** The detail of the `403` when the caller does not hold it. */
  readonly detail: string;
}
