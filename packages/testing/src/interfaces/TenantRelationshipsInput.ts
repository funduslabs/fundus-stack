import type { IConsistency } from "@fundusstack/authz";
import type { FakePlatformState } from "./FakePlatformState.ts";

/**
 * Input of `readTenantRelationships`.
 */
export interface TenantRelationshipsInput {
  /** The shared state. */
  readonly state: FakePlatformState;
  /** The tenant of the token. */
  readonly tenantId: string;
  /** The query with the `filter[…]` parameters. */
  readonly query: URLSearchParams;
  /** How fresh the read must be. */
  readonly consistency: IConsistency;
}
