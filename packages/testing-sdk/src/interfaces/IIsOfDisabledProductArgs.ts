import type { IFakePlatformState } from "./IFakePlatformState.ts";

/**
 * A resource type as one organisation asks about it.
 */
export interface IIsOfDisabledProductArgs {
  /** The fake platform's state. */
  readonly state: IFakePlatformState;
  /** The tenant of the caller's token. */
  readonly tenantId: string;
  /** The type of the resource, e.g. `notes/notebook`. */
  readonly resourceType: string;
}
