import type { Tenant } from "../../../interfaces/Tenant.ts";

/**
 * The result of a `PATCH /organization` inside its transaction: the
 * organization as stored, and whether anything changed.
 */
export interface OrganizationUpdate {
  /** The tenant after the change. */
  readonly tenant: Tenant;
  /** Names of the attributes that changed; empty when the request changed nothing. */
  readonly changed: readonly string[];
}
