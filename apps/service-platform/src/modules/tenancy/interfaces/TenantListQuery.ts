import type { SortField } from "../../../http/jsonApi/interfaces/SortField.ts";

/**
 * One page of tenants to read.
 */
export interface TenantListQuery {
  /** Statuses to match; empty for all. */
  readonly statuses: readonly string[];
  /** Slugs to match; empty for all. */
  readonly slugs: readonly string[];
  /** Text to find in name or slug. */
  readonly search?: string;
  /** Sort fields in reading order, the id last. */
  readonly sort: readonly SortField[];
  /** Values of the cursor's tenant for the sort fields, when reading after one. */
  readonly cursor?: readonly string[];
  /** How many tenants to read at most. */
  readonly limit: number;
}
