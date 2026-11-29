import type { Tenant } from "./Tenant.ts";

/**
 * A page of tenants with the cursors of its neighbours.
 */
export interface TenantPage {
  /** The tenants, in order. */
  readonly tenants: readonly Tenant[];
  /** Cursor for `page[after]`, when there is a next page. */
  readonly nextCursor?: string;
  /** Cursor for `page[before]`, when there is a previous page. */
  readonly previousCursor?: string;
}
