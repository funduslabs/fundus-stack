import type { TenantSettings } from "./TenantSettings.ts";

/**
 * A tenant as the rest of the service sees it, e.g. in the request context.
 */
export interface Tenant {
  /** Globally unique id (`ten_…`), the `tenantId` of rows, events and tokens. */
  readonly id: string;
  /** Subdomain label of the tenant origin. */
  readonly slug: string;
  /** Display name. */
  readonly name: string;
  /** `active` or `suspended`. */
  readonly status: "active" | "suspended";
  /** Language for users who chose none. */
  readonly defaultLocale: "en" | "de";
  /** Settings, defaults applied. */
  readonly settings: TenantSettings;
  /** When the tenant was created. */
  readonly createdAt: Date;
  /** When the tenant last changed. */
  readonly updatedAt: Date;
}
