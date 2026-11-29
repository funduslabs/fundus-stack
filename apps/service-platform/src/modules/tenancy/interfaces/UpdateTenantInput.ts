import type { TenantChanges } from "./TenantChanges.ts";

/**
 * A change of one tenant.
 */
export interface UpdateTenantInput {
  /** Id of the tenant. */
  readonly tenantId: string;
  /** What changes. */
  readonly changes: TenantChanges;
}
