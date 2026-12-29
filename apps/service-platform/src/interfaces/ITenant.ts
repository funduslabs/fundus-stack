import type { ITenantSettings } from "./ITenantSettings.ts";

/**
 * A tenant as the rest of the service sees it, e.g. in the request context.
 */
export interface ITenant {
  /** Globally unique id, the `tenantId` of rows, events and tokens. */
  readonly id: string;
  /** Short name of the tenant: a DNS label. */
  readonly slug: string;
  /** The full address of the tenant, `host` or `host:port`: where the tenant is reached and what its issuer is made of. */
  readonly host: string;
  /** Display name. */
  readonly name: string;
  /** `setting_up` until its relationships are in SpiceDB, then `active`; `suspended`, `deletion_due` and `being_deleted` by operators. */
  readonly status: "setting_up" | "active" | "suspended" | "deletion_due" | "being_deleted";
  /** When an operator marked the tenant for deletion; null while it is not marked. */
  readonly markedForDeletionAt: Date | null;
  /** While it is `being_deleted`: the services that have not confirmed the deletion yet (`unconfirmedServicesOf`). */
  readonly unconfirmedServices?: readonly string[];
  /** Language for users who chose none. */
  readonly defaultLocale: "en" | "de";
  /** Settings, defaults applied. */
  readonly settings: ITenantSettings;
  /** Whether the tenant is a demo, a tenant with an end date; never changes. */
  readonly isDemo: boolean;
  /** When a demo ends; null for every other tenant. */
  readonly expiresAt: Date | null;
  /** `filling` and `closing` while a service fills a demo with example data; `handed_over` afterwards and for every other tenant. */
  readonly phase: "filling" | "closing" | "handed_over";
  /** When the filling of a demo ended; null for a tenant that was never filled. */
  readonly closedAt: Date | null;
  /** The invented owner of a demo until it is handed over. */
  readonly exampleOwnerId: string | null;
  /** When a demo was handed over, for one of an operator when it was created; never changes. Null before, when it is not known, and for every other tenant. */
  readonly handedOverAt: Date | null;
  /** How many real people ever got an account in a demo, deleted ones included; never falls. Null when it is not known, and for every other tenant. */
  readonly peopleCount: number | null;
  /** When the tenant was created. */
  readonly createdAt: Date;
  /** When the tenant last changed. */
  readonly updatedAt: Date;
}
