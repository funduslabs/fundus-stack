import type { IObjectReference } from "@fundusstack/server-sdk/spicedb";

/**
 * Input of `readStoredZedTokens`: the resource of a check and where its
 * token is stored.
 */
export interface IReadStoredZedTokensArgs {
  /** The tenant of the request. */
  readonly tenantId: string;
  /** The resource that is checked. */
  readonly resource: IObjectReference;
  /** The table that stores the resource's token (`zedTokenTableOf`). */
  readonly table: string;
}
