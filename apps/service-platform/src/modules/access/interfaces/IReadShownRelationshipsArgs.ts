import type { IReadMatchingRelationshipsArgs } from "./IReadMatchingRelationshipsArgs.ts";

/**
 * A relationship read of the authorisation API in one tenant.
 */
export interface IReadShownRelationshipsArgs extends IReadMatchingRelationshipsArgs {
  /** The tenant, whose customer services' resources are read below their prefix. */
  readonly tenantId: string;
}
