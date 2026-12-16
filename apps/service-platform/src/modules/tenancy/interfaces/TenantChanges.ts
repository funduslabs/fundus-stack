import type { TenantSettings } from "./TenantSettings.ts";

/**
 * Attributes of a tenant to change; absent members stay.
 */
export interface TenantChanges {
  /** New address: only `platform.setup` changes it. */
  readonly host?: string;
  /** New display name. */
  readonly name?: string;
  /** New status: set by operators (`active`, `suspended`) and by the end of the setup (`active`). */
  readonly status?: "active" | "suspended";
  /** New language for users who chose none. */
  readonly defaultLocale?: "en" | "de";
  /** New settings, complete. */
  readonly settings?: TenantSettings;
}
