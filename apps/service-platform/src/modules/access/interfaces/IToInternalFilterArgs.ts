import type { IReadRelationshipsFilter } from "@fundusstack/server-sdk/spicedb";

/**
 * A relationship filter of the authorisation API in a tenant.
 */
export interface IToInternalFilterArgs {
  /** The tenant of the request. */
  readonly tenantId: string;
  /** The filter, with the types and ids the API shows. */
  readonly filter: IReadRelationshipsFilter;
}
