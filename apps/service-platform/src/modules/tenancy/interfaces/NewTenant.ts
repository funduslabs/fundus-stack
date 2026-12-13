import type { TenantSettings } from "./TenantSettings.ts";

/**
 * A tenant to create.
 */
export interface NewTenant {
  /** Id, `ten_…`. */
  readonly id: string;
  /** Short name: a DNS label. */
  readonly slug: string;
  /** The full address, `host` or `host:port`. */
  readonly host: string;
  /** Display name. */
  readonly name: string;
  /** `active` or `suspended`. */
  readonly status: "active" | "suspended";
  /** Language for users who chose none. */
  readonly defaultLocale: "en" | "de";
  /** Settings, defaults applied. */
  readonly settings: TenantSettings;
}
