import type { TenantSettings } from "./TenantSettings.ts";

/**
 * A tenant as the rest of the service sees it, e.g. in the request context.
 */
export interface Tenant {
  /** Globally unique id, the `tenantId` of rows, events and tokens. */
  readonly id: string;
  /** Short name of the tenant: a DNS label. */
  readonly slug: string;
  /** The full address of the tenant, `host` or `host:port`: where the tenant is reached and what its issuer is made of. */
  readonly host: string;
  /** Display name. */
  readonly name: string;
  /** `setting_up` until its relationships are in SpiceDB, then `active`; `suspended` by operators. */
  readonly status: "setting_up" | "active" | "suspended";
  /** Language for users who chose none. */
  readonly defaultLocale: "en" | "de";
  /** Settings, defaults applied. */
  readonly settings: TenantSettings;
  /** When the tenant was created. */
  readonly createdAt: Date;
  /** When the tenant last changed. */
  readonly updatedAt: Date;
}
