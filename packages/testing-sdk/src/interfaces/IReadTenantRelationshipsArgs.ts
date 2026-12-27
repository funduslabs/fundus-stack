import type { IConsistency } from "@fundusstack/server-sdk/spicedb";
import type { IFakePlatformState } from "./IFakePlatformState.ts";

/**
 * Input of `readTenantRelationships`.
 */
export interface IReadTenantRelationshipsArgs {
  /** The shared state. */
  readonly state: IFakePlatformState;
  /** The tenant of the token. */
  readonly tenantId: string;
  /** The query with the `filter[…]` parameters. */
  readonly query: URLSearchParams;
  /** How fresh the read must be. */
  readonly consistency: IConsistency;
}
