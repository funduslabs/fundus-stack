import type { ITenantPermission } from "./ITenantPermission.ts";

/**
 * Names several tenant-wide rights of the request's principal.
 */
export interface IHeldTenantPermissionsArgs {
  /** The rights, e.g. `platform.manage_users`. */
  readonly permissions: readonly ITenantPermission[];
}
