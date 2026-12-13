import type { PlatformPermissions, PlatformPrincipal, PlatformTenant } from "./Platform.ts";

/** What `isEnabled` of a module or a plugin decides on. */
export interface IIsEnabledContext {
  /** The signed-in user. */
  readonly principal: PlatformPrincipal;
  /** The current tenant. */
  readonly tenant: PlatformTenant;
  /** The tenant-wide permissions of the user. */
  readonly permissions: PlatformPermissions;
}
