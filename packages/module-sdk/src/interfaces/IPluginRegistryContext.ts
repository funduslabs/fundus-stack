import type { PlatformPrincipal, PlatformTenant } from "./Platform.ts";

/** The user `isEnabled` of modules and plugins decides on. */
export interface IPluginRegistryContext {
  /** The signed-in user. */
  readonly principal: PlatformPrincipal;
  /** The current tenant. */
  readonly tenant: PlatformTenant;
  /** The tenant-wide permissions of the user. */
  readonly permissions: Iterable<string>;
}
