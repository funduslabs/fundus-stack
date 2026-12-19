import type { IFakeCaller } from "./IFakeCaller.ts";

/**
 * A batch of relationship updates to check and apply.
 */
export interface IWriteTenantRelationshipsArgs {
  /** Who writes. */
  readonly caller: IFakeCaller;
  /** The attributes of the request document. */
  readonly attributes: Record<string, unknown>;
}
