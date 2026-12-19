import type { ITenantChanges } from "./ITenantChanges.ts";

/**
 * A change of one tenant.
 */
export interface IUpdateTenantRowArgs {
  /** Id of the tenant. */
  readonly tenantId: string;
  /** What changes. */
  readonly changes: ITenantChanges;
}
