import type { ITenantSettings } from "../../../interfaces/ITenantSettings.ts";

/**
 * A tenant to create.
 */
export interface INewTenant {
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
  readonly settings: ITenantSettings;
  /** Whether it is a demo; `false` when absent. */
  readonly isDemo?: boolean;
  /** When the demo ends; only and always for a demo. */
  readonly expiresAt?: Date;
  /** `filling` for a demo that a service fills with example data; `handed_over` when absent. */
  readonly phase?: "filling";
  /** Whether `platform.setup` creates it; `false` when absent. */
  readonly isFromSetup?: boolean;
}
