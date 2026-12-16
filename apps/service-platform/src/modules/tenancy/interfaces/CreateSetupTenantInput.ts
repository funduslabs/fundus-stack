import type { PlatformConfig } from "../../../config/interfaces/PlatformConfig.ts";

/**
 * The section `platform.setup` to create the tenant from.
 */
export interface CreateSetupTenantInput {
  /** The section. */
  readonly setup: NonNullable<PlatformConfig["setup"]>;
}
