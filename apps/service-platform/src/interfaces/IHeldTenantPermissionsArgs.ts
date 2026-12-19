import type { ITenantPermission } from "./ITenantPermission.ts";

/**
 * Names several tenant-wide rights of the request's principal.
 *
 * @typeParam TPermission - The type of the rights: by default the known
 * ones, or any permission id (`notes.edit`, `x-invoices.approve`).
 */
export interface IHeldTenantPermissionsArgs<TPermission extends string = ITenantPermission> {
  /** The rights, e.g. `platform.manage_users`. */
  readonly permissions: readonly TPermission[];
}
