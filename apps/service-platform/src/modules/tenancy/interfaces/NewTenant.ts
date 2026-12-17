import type { TenantSettings } from "../../../interfaces/TenantSettings.ts";

/**
 * A tenant to create.
 */
export interface NewTenant {
  /** Id. */
  readonly id: string;
  /** Short name: a DNS label. */
  readonly slug: string;
  /** The full address, `host` or `host:port`. */
  readonly host: string;
  /** Display name. */
  readonly name: string;
  /** `setting_up` or `suspended`. */
  readonly status: "setting_up" | "suspended";
  /** Language for users who chose none. */
  readonly defaultLocale: "en" | "de";
  /** Settings, defaults applied. */
  readonly settings: TenantSettings;
  /** Whether `platform.setup` creates it; `false` when absent. */
  readonly fromSetup?: boolean;
}
