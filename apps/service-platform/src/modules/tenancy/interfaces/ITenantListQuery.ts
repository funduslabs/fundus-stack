import type { ISortField } from "@fundusstack/server-sdk/http";

/**
 * One page of tenants to read.
 */
export interface ITenantListQuery {
  /** Statuses to match; empty for all. */
  readonly statuses: readonly string[];
  /** Slugs to match; empty for all. */
  readonly slugs: readonly string[];
  /** Whether to match only demos or only other tenants; both when absent. */
  readonly isDemo?: boolean;
  /** Text to find in name or slug. */
  readonly search?: string;
  /** Sort fields in reading order, the id last. */
  readonly sort: readonly ISortField[];
  /** Values of the cursor's tenant for the sort fields, when reading after one. */
  readonly cursor?: readonly string[];
  /** How many tenants to read at most. */
  readonly limit: number;
}
